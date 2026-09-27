# app/services/ml_service.py
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score, mean_absolute_error
from sklearn.ensemble import IsolationForest
from sqlalchemy.orm import Session
from app.models.sales_record import SalesRecord

MIN_MONTHS_REQUIRED = 4


# ---------------------------------------------------------------------------
# Revenue prediction (Module 12)
# ---------------------------------------------------------------------------

def _load_monthly_revenue(db: Session, dataset_id: int = None) -> pd.DataFrame:
    """Aggregate sales_records into one revenue total per calendar month."""
    query = db.query(SalesRecord)
    if dataset_id is not None:
        query = query.filter(SalesRecord.dataset_id == dataset_id)
    records = query.all()

    rows = [{"date": r.date, "quantity": r.quantity or 0, "price": r.price or 0} for r in records]
    df = pd.DataFrame(rows)
    if df.empty:
        return df

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date"])
    df["revenue"] = df["quantity"] * df["price"]
    df["year_month"] = df["date"].dt.to_period("M")

    monthly = df.groupby("year_month")["revenue"].sum().sort_index().reset_index()
    monthly["month_index"] = range(len(monthly))
    return monthly


def predict_next_month_revenue(db: Session, dataset_id: int = None) -> dict:
    monthly = _load_monthly_revenue(db, dataset_id)

    if monthly.empty or len(monthly) < MIN_MONTHS_REQUIRED:
        found = 0 if monthly.empty else len(monthly)
        return {
            "has_prediction": False,
            "message": (
                f"Not enough historical data yet. At least {MIN_MONTHS_REQUIRED} months "
                f"of sales history are needed for a reliable prediction (found {found})."
            ),
        }

    X = monthly[["month_index"]].values
    y = monthly["revenue"].values

    # Hold out the most recent month as a genuine, unseen test point
    X_train, y_train = X[:-1], y[:-1]
    X_test, y_test = X[-1:], y[-1:]

    eval_model = LinearRegression()
    eval_model.fit(X_train, y_train)
    y_pred_test = eval_model.predict(X_test)

    mae = float(mean_absolute_error(y_test, y_pred_test))
    r2 = float(r2_score(y_test, y_pred_test)) if len(y_test) > 1 else None

    # Refit on ALL available data for the actual forward-looking prediction
    final_model = LinearRegression()
    final_model.fit(X, y)
    next_month_index = np.array([[monthly["month_index"].max() + 1]])
    predicted_revenue = max(0.0, round(float(final_model.predict(next_month_index)[0]), 2))

    last_period = monthly["year_month"].iloc[-1]
    predicted_period = last_period + 1

    return {
        "has_prediction": True,
        "model": "Linear Regression",
        "months_used": len(monthly),
        "predicted_month": str(predicted_period),
        "predicted_revenue": predicted_revenue,
        "evaluation": {
            "method": "Held out the most recent month as a test point",
            "mean_absolute_error": round(mae, 2),
            "r2_score": round(r2, 3) if r2 is not None else None,
            "note": (
                "Evaluated on a single held-out month due to limited history — "
                "treat this as a rough trend estimate, not a guaranteed accuracy figure."
            ),
        },
    }

def get_revenue_history(db: Session, dataset_id: int = None) -> list:
    """Return monthly revenue as a plain list, for charting actual trend alongside the prediction."""
    monthly = _load_monthly_revenue(db, dataset_id)
    if monthly.empty:
        return []
    return [
        {"month": str(row["year_month"]), "revenue": round(float(row["revenue"]), 2)}
        for _, row in monthly.iterrows()
    ]


# ---------------------------------------------------------------------------
# Anomaly detection (Module 16)
# ---------------------------------------------------------------------------

def _load_order_rows(db: Session, dataset_id: int = None) -> pd.DataFrame:
    """Load raw per-order quantity/price/revenue, for anomaly detection."""
    query = db.query(SalesRecord)
    if dataset_id is not None:
        query = query.filter(SalesRecord.dataset_id == dataset_id)
    records = query.all()

    rows = [{"quantity": r.quantity or 0, "price": r.price or 0} for r in records]
    df = pd.DataFrame(rows)
    if df.empty:
        return df
    df["revenue"] = df["quantity"] * df["price"]
    return df


def detect_order_anomalies(db: Session, dataset_id: int = None) -> dict:
    """Flag unusual individual orders using Isolation Forest."""
    df = _load_order_rows(db, dataset_id)
    if df.empty or len(df) < 10:
        return {"has_result": False, "message": "Not enough orders yet for anomaly detection (need at least 10)."}

    features = df[["quantity", "price", "revenue"]]
    model = IsolationForest(contamination=0.05, random_state=42)
    predictions = model.fit_predict(features)  # -1 = anomaly, 1 = normal
    anomaly_count = int((predictions == -1).sum())

    return {
        "has_result": True,
        "total_orders": len(df),
        "anomalies_detected": anomaly_count,
        "method": "Isolation Forest (scikit-learn), contamination=5%",
    }


# ---------------------------------------------------------------------------
# Per-product inventory forecasting (Module 17)
# ---------------------------------------------------------------------------

def _load_product_monthly(db: Session, dataset_id: int = None) -> pd.DataFrame:
    query = db.query(SalesRecord)
    if dataset_id is not None:
        query = query.filter(SalesRecord.dataset_id == dataset_id)
    records = query.all()

    rows = [{"product": r.product, "date": r.date, "quantity": r.quantity or 0} for r in records]
    df = pd.DataFrame(rows)
    if df.empty:
        return df
    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date", "product"])
    df["year_month"] = df["date"].dt.to_period("M")
    return df


def forecast_inventory_demand(db: Session, dataset_id: int = None) -> dict:
    df = _load_product_monthly(db, dataset_id)
    if df.empty:
        return {"has_forecast": False, "message": "No product sales data available yet."}

    results = []
    for product, group in df.groupby("product"):
        monthly = group.groupby("year_month")["quantity"].sum().sort_index().reset_index()
        if len(monthly) < MIN_MONTHS_REQUIRED:
            continue
        monthly["month_index"] = range(len(monthly))
        X = monthly[["month_index"]].values
        y = monthly["quantity"].values

        model = LinearRegression()
        model.fit(X, y)
        next_index = np.array([[monthly["month_index"].max() + 1]])
        predicted_units = max(0, round(float(model.predict(next_index)[0])))

        results.append({"product": product, "predicted_units_next_month": predicted_units})

    if not results:
        return {
            "has_forecast": False,
            "message": f"Not enough monthly history per product yet (need at least {MIN_MONTHS_REQUIRED} months).",
        }

    return {"has_forecast": True, "forecasts": sorted(results, key=lambda r: -r["predicted_units_next_month"])}