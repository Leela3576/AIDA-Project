# tests/test_ml.py
from app.database import SessionLocal
from app.services.ml_service import predict_next_month_revenue, MIN_MONTHS_REQUIRED


def test_prediction_structure():
    db = SessionLocal()
    result = predict_next_month_revenue(db, dataset_id=None)
    db.close()

    assert "has_prediction" in result
    if result["has_prediction"]:
        assert "predicted_revenue" in result
        assert "evaluation" in result
        assert "mean_absolute_error" in result["evaluation"]
        assert result["predicted_revenue"] >= 0
    else:
        assert "message" in result


def test_min_months_constant():
    assert MIN_MONTHS_REQUIRED >= 2