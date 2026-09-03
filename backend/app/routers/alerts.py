# app/routers/alerts.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.analytics_service import compute_analytics, get_latest_dataset_id
from app.services.alert_service import generate_alerts
from app.services.ml_service import detect_order_anomalies

router = APIRouter()


@router.get("/api/alerts")
def get_alerts(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    analytics = compute_analytics(db, target_id)
    alerts = generate_alerts(analytics)

    anomaly_result = detect_order_anomalies(db, target_id)
    if anomaly_result.get("has_result") and anomaly_result["anomalies_detected"] > 0:
        alerts.append({
            "level": "warning",
            "icon": "🟠",
            "message": (
                f"{anomaly_result['anomalies_detected']} unusual order(s) detected out of "
                f"{anomaly_result['total_orders']} via anomaly detection — may indicate data "
                f"entry errors or outlier transactions."
            ),
        })

    return {"alerts": alerts}