# app/routers/upload.py
import math
import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session

from app.services.data_processor import load_dataframe, analyze_quality
from app.services.auth_service import require_role
from app.services.analytics_service import compute_analytics
from app.services.alert_service import generate_alerts
from app.services.websocket_manager import manager
from app.database import get_db
from app.models.dataset import Dataset
from app.models.sales_record import SalesRecord
from app.models.user import User

router = APIRouter()


def clean_for_json(records: list) -> list:
    """Replace any NaN float values with None, so the data is valid JSON."""
    cleaned = []
    for record in records:
        cleaned_record = {}
        for key, value in record.items():
            if isinstance(value, float) and math.isnan(value):
                cleaned_record[key] = None
            else:
                cleaned_record[key] = value
        cleaned.append(cleaned_record)
    return cleaned


@router.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin", "Analyst")),
):
    filename = file.filename
    contents = await file.read()

    try:
        df = load_dataframe(filename, contents)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not parse file: {str(e)}")

    quality_report = analyze_quality(df)

    # 1. Save the dataset record
    new_dataset = Dataset(
        filename=filename,
        rows=quality_report["rows"],
        columns=quality_report["columns"],
        quality_score=quality_report["quality_score"],
    )
    db.add(new_dataset)
    db.commit()
    db.refresh(new_dataset)

    # 2. Save each row as a sales record, if the expected columns exist
    df_lower_cols = {c.lower(): c for c in df.columns}
    expected = ["date", "product", "category", "region", "quantity", "price"]
    has_cost = "cost" in df_lower_cols
    has_customer = "customer" in df_lower_cols

    if all(col in df_lower_cols for col in expected):
        for _, row in df.iterrows():
            record = SalesRecord(
                dataset_id=new_dataset.id,
                date=row[df_lower_cols["date"]] if pd.notna(row[df_lower_cols["date"]]) else None,
                product=row[df_lower_cols["product"]] if pd.notna(row[df_lower_cols["product"]]) else None,
                category=row[df_lower_cols["category"]] if pd.notna(row[df_lower_cols["category"]]) else None,
                region=row[df_lower_cols["region"]] if pd.notna(row[df_lower_cols["region"]]) else None,
                quantity=row[df_lower_cols["quantity"]] if pd.notna(row[df_lower_cols["quantity"]]) else None,
                price=row[df_lower_cols["price"]] if pd.notna(row[df_lower_cols["price"]]) else None,
                cost=row[df_lower_cols["cost"]] if has_cost and pd.notna(row[df_lower_cols["cost"]]) else None,
                customer=row[df_lower_cols["customer"]] if has_customer and pd.notna(row[df_lower_cols["customer"]]) else None,
            )
            db.add(record)
        db.commit()

    # 3. Broadcast any critical/warning alerts live over WebSocket
    analytics_snapshot = compute_analytics(db, new_dataset.id)
    new_alerts = generate_alerts(analytics_snapshot)
    for alert in new_alerts:
        if alert["level"] in ("critical", "warning"):
            await manager.broadcast({
                "type": "alert",
                "level": alert["level"],
                "icon": alert["icon"],
                "message": alert["message"],
            })

    raw_preview = df.head(5).to_dict(orient="records")
    safe_preview = clean_for_json(raw_preview)

    return {
        "filename": filename,
        "dataset_id": new_dataset.id,
        "preview": safe_preview,
        **quality_report,
    }