# app/services/customer_service.py
import pandas as pd
from sqlalchemy.orm import Session
from app.models.sales_record import SalesRecord

CHURN_THRESHOLD_DAYS = 60  # no purchase in this many days = at risk of churn


def _load_customer_df(db: Session, dataset_id: int = None) -> pd.DataFrame:
    query = db.query(SalesRecord)
    if dataset_id is not None:
        query = query.filter(SalesRecord.dataset_id == dataset_id)
    records = query.all()

    rows = [
        {
            "customer": r.customer,
            "date": r.date,
            "quantity": r.quantity or 0,
            "price": r.price or 0,
        }
        for r in records
        if r.customer  # only rows that actually have a customer identifier
    ]
    df = pd.DataFrame(rows)
    if df.empty:
        return df

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date"])
    df["revenue"] = df["quantity"] * df["price"]
    return df


def compute_rfm(db: Session, dataset_id: int = None) -> dict:
    df = _load_customer_df(db, dataset_id)
    if df.empty:
        return {
            "has_customer_data": False,
            "message": "No customer data available. Upload a dataset with a 'customer' column to enable segmentation, RFM, CLV, and churn analysis.",
        }

    snapshot_date = df["date"].max()

    rfm = df.groupby("customer").agg(
        last_purchase=("date", "max"),
        frequency=("date", "count"),
        monetary=("revenue", "sum"),
    ).reset_index()
    rfm["recency_days"] = (snapshot_date - rfm["last_purchase"]).dt.days

    # Simple 3-tier scoring per metric (1 = worst, 3 = best), then combine into a segment label
    def score_recency(days):
        if days <= 14:
            return 3
        elif days <= CHURN_THRESHOLD_DAYS:
            return 2
        return 1

    def score_quantile(series, value, reverse=False):
        q1, q2 = series.quantile([0.33, 0.66])
        if reverse:
            if value <= q1:
                return 3
            elif value <= q2:
                return 2
            return 1
        if value <= q1:
            return 1
        elif value <= q2:
            return 2
        return 3

    rfm["r_score"] = rfm["recency_days"].apply(score_recency)
    rfm["f_score"] = rfm["frequency"].apply(lambda v: score_quantile(rfm["frequency"], v))
    rfm["m_score"] = rfm["monetary"].apply(lambda v: score_quantile(rfm["monetary"], v))
    rfm["rfm_total"] = rfm["r_score"] + rfm["f_score"] + rfm["m_score"]

    def segment(row):
        if row["rfm_total"] >= 8:
            return "Champions"
        elif row["r_score"] == 1:
            return "At Risk"
        elif row["rfm_total"] >= 6:
            return "Loyal Customers"
        return "New / Occasional"

    rfm["segment"] = rfm.apply(segment, axis=1)

    # Simple CLV estimate: average order value × purchase frequency, projected annually
    rfm["avg_order_value"] = rfm["monetary"] / rfm["frequency"]
    date_span_days = max((df["date"].max() - df["date"].min()).days, 1)
    rfm["estimated_clv"] = round(
        rfm["monetary"] * (365 / date_span_days), 2
    )

    rfm["at_risk_of_churn"] = rfm["recency_days"] > CHURN_THRESHOLD_DAYS

    segment_counts = rfm["segment"].value_counts().to_dict()
    at_risk_customers = rfm[rfm["at_risk_of_churn"]]["customer"].tolist()

    return {
        "has_customer_data": True,
        "total_customers": len(rfm),
        "segment_counts": segment_counts,
        "at_risk_count": len(at_risk_customers),
        "at_risk_customers": at_risk_customers[:20],  # cap the list
        "top_customers_by_clv": (
            rfm.sort_values("estimated_clv", ascending=False)
            .head(5)[["customer", "estimated_clv", "segment"]]
            .to_dict(orient="records")
        ),
    }