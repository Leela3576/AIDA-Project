# app/services/report_service.py
from sqlalchemy.orm import Session
from app.services.analytics_service import compute_analytics, get_latest_dataset_id
from app.services.ml_service import predict_next_month_revenue
from app.services.ai_service import generate_insights
from app.services.recommendation_service import generate_recommendations
from app.services.data_processor import analyze_quality


def gather_report_data(db: Session, dataset_id: int = None) -> dict:
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    analytics = compute_analytics(db, target_id)
    prediction = predict_next_month_revenue(db, target_id)
    insights = generate_insights(analytics)
    recommendations = generate_recommendations(analytics)

    return {
        "analytics": analytics,
        "prediction": prediction,
        "insights": insights,
        "recommendations": recommendations,
    }