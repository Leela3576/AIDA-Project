# app/routers/recommendations.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.analytics_service import compute_analytics, get_latest_dataset_id
from app.services.recommendation_service import generate_recommendations

router = APIRouter()


@router.get("/api/recommendations")
def get_recommendations(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    analytics = compute_analytics(db, target_id)
    return {"recommendations": generate_recommendations(analytics)}