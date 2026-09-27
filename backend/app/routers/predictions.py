# app/routers/predictions.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.ml_service import predict_next_month_revenue, get_revenue_history, forecast_inventory_demand
from app.services.analytics_service import get_latest_dataset_id

router = APIRouter()


@router.get("/api/predictions")
def get_predictions(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return predict_next_month_revenue(db, target_id)


@router.get("/api/predictions/history")
def get_prediction_history(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return {"history": get_revenue_history(db, target_id)}


@router.get("/api/predictions/inventory")
def get_inventory_predictions(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return forecast_inventory_demand(db, target_id)