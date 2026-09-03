# app/routers/analytics.py
from datetime import date, timedelta
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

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
    period: str = Query("30d"),  # 7d | 30d | 6m | 1y
    dataset_id: int = Query(None),
    db: Session = Depends(get_db),
):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    today = date.today()
    days_map = {"7d": 7, "30d": 30, "6m": 182, "1y": 365}
    span = days_map.get(period, 30)

    current_start = today - timedelta(days=span)
    current_end = today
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