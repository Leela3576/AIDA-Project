# app/routers/predictions.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.ml_service import predict_next_month_revenue
from app.services.analytics_service import get_latest_dataset_id

router = APIRouter()


@router.get("/api/predictions")
def get_predictions(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    return predict_next_month_revenue(db, target_id)