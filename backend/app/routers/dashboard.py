# app/routers/dashboard.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.analytics_service import compute_analytics, get_latest_dataset_id

router = APIRouter()


@router.get("/api/dashboard")
def get_dashboard_data(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    analytics = compute_analytics(db, target_id)

    if not analytics["has_data"]:
        return {"has_data": False, "message": analytics["message"]}

    return {
        "has_data": True,
        "revenue": analytics["total_revenue"],
        "orders": analytics["total_orders"],
        "average_order_value": analytics["average_order_value"],
        "growth_percent": analytics["overall_growth_percent"],
    }