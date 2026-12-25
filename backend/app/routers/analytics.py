# app/routers/analytics.py
from datetime import date, timedelta
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.services.analytics_service import (
    compute_analytics, compute_profit_analysis, compute_kpi_comparison, get_latest_dataset_id
)
from app.services.customer_service import compute_rfm
from app.services.ml_service import forecast_inventory_demand

router = APIRouter()


@router.get("/api/analytics")
def get_analytics(
    dataset_id: int = Query(None),
    start_date: date = Query(None),
    end_date: date = Query(None),
    region: str = Query(None),
    product: str = Query(None),
    category: str = Query(None),
    db: Session = Depends(get_db),
):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return compute_analytics(db, target_id, start_date, end_date, region, product, category)


@router.get("/api/analytics/compare")
def get_kpi_comparison(
    period: str = Query("30d"),
    dataset_id: int = Query(None),
    db: Session = Depends(get_db),
):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)

    from app.models.sales_record import SalesRecord

    # MAX() ignores blank dates, so rows with a missing date can't become the anchor
    anchor_date = (
        db.query(func.max(SalesRecord.date))
        .filter(SalesRecord.dataset_id == target_id)
        .scalar()
    ) or date.today()

    days_map = {"today": 1, "7d": 7, "30d": 30, "6m": 182, "1y": 365}
    span = days_map.get(period, 30)

    current_start = anchor_date - timedelta(days=span)
    current_end = anchor_date
    previous_start = current_start - timedelta(days=span)
    previous_end = current_start

    return compute_kpi_comparison(db, target_id, current_start, current_end, previous_start, previous_end)


@router.get("/api/analytics/profit")
def get_profit_analysis(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return compute_profit_analysis(db, target_id)


@router.get("/api/analytics/customers")
def get_customer_analytics(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return compute_rfm(db, target_id)


@router.get("/api/analytics/inventory-forecast")
def get_inventory_forecast(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return forecast_inventory_demand(db, target_id)
from app.models.dataset import Dataset

@router.get("/api/datasets")
def list_datasets(db: Session = Depends(get_db)):
    datasets = db.query(Dataset).order_by(Dataset.id.desc()).all()
    return [
        {
            "id": d.id,
            "filename": d.filename,
            "rows": d.rows,
            "quality_score": d.quality_score,
            "uploaded_at": d.uploaded_at.isoformat() if d.uploaded_at else None,
        }
        for d in datasets
    ]