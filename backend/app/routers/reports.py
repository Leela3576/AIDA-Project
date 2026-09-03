# app/routers/reports.py
import io
import pandas as pd
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.report_service import gather_report_data
from app.services.pdf_report import build_pdf_report
from app.services.excel_report import build_excel_report

router = APIRouter()


@router.get("/api/reports/pdf")
def get_pdf_report(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    report_data = gather_report_data(db, dataset_id)
    pdf_bytes = build_pdf_report(report_data)
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=aida_report.pdf"},
    )


@router.get("/api/reports/excel")
def get_excel_report(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    report_data = gather_report_data(db, dataset_id)
    excel_bytes = build_excel_report(report_data)
    return StreamingResponse(
        io.BytesIO(excel_bytes),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=aida_report.xlsx"},
    )


@router.get("/api/reports/csv")
def get_csv_report(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    report_data = gather_report_data(db, dataset_id)
    analytics = report_data["analytics"]

    if not analytics.get("has_data"):
        df = pd.DataFrame({"Message": [analytics.get("message", "No data available.")]})
    else:
        df = pd.DataFrame({
            "Metric": ["Total Revenue", "Total Orders", "Average Order Value", "Revenue Growth %"],
            "Value": [
                analytics["total_revenue"],
                analytics["total_orders"],
                analytics["average_order_value"],
                analytics["overall_growth_percent"],
            ],
        })

    csv_buffer = io.StringIO()
    df.to_csv(csv_buffer, index=False)
    return StreamingResponse(
        io.BytesIO(csv_buffer.getvalue().encode()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=aida_report.csv"},
    )