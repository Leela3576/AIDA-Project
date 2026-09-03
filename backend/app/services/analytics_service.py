# app/services/analytics_service.py
import pandas as pd
from sqlalchemy.orm import Session
from app.models.sales_record import SalesRecord
from app.models.dataset import Dataset

# Maps raw category text (lowercased) from uploaded CSVs into 5 fixed report buckets.
CATEGORY_MAP = {
    "electronics": "Electronics",
    "clothing": "Clothing",
    "beauty": "Beauty",
    "home & kitchen": "Home & Kitchen",
    "home and kitchen": "Home & Kitchen",
    "home": "Home & Kitchen",
    "kitchen": "Home & Kitchen",
}


def get_latest_dataset_id(db: Session):
    """Return the ID of the most recently uploaded dataset, or None if nothing's been uploaded."""
    latest = db.query(Dataset).order_by(Dataset.id.desc()).first()
    return latest.id if latest else None


def _load_records_df(
    db: Session,
    dataset_id: int = None,
    start_date=None,
    end_date=None,
    region: str = None,
    product: str = None,
    category: str = None,
) -> pd.DataFrame:
    """Pull sales_records from PostgreSQL into a DataFrame, with optional dataset/date/region/product/category filters."""
    query = db.query(SalesRecord)
    if dataset_id is not None:
        query = query.filter(SalesRecord.dataset_id == dataset_id)
    if start_date is not None:
        query = query.filter(SalesRecord.date >= start_date)
    if end_date is not None:
        query = query.filter(SalesRecord.date <= end_date)
    if region:
        query = query.filter(SalesRecord.region == region)
    if product:
        query = query.filter(SalesRecord.product == product)
    if category:
        query = query.filter(SalesRecord.category == category)
    records = query.all()

    rows = [
        {
            "date": r.date,
            "product": r.product,
            "category": r.category,
            "region": r.region,
            "quantity": r.quantity or 0,
            "price": r.price or 0,
        }
        for r in records
    ]
    df = pd.DataFrame(rows)
    if df.empty:
        return df

    df["revenue"] = df["quantity"] * df["price"]
    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df["year_month"] = df["date"].dt.to_period("M")
    return df


def _growth_from_series(monthly: pd.Series) -> float:
    """Compare the last two points in a monthly revenue series and return % change."""
    if len(monthly) < 2:
        return 0.0
    current = monthly.iloc[-1]
    previous = monthly.iloc[-2]
    if previous == 0:
        return 0.0
    return round(((current - previous) / previous) * 100, 1)


def _monthly_growth(df: pd.DataFrame, group_col: str = None):
    """Overall growth %, or a dict of growth % per group (e.g. per region or product)."""
    if df.empty or df["year_month"].dropna().empty:
        return {} if group_col else 0.0

    if group_col:
        result = {}
        for group_value, group_df in df.groupby(group_col):
            monthly = group_df.groupby("year_month")["revenue"].sum().sort_index()
            result[group_value] = _growth_from_series(monthly)
        return result

    monthly = df.groupby("year_month")["revenue"].sum().sort_index()
    return _growth_from_series(monthly)


def compute_analytics(
    db: Session,
    dataset_id: int = None,
    start_date=None,
    end_date=None,
    region: str = None,
    product: str = None,
    category: str = None,
) -> dict:
    df = _load_records_df(db, dataset_id, start_date, end_date, region, product, category)

    if df.empty:
        return {
            "has_data": False,
            "message": "No sales data available yet. Upload a dataset with date, product, category, region, quantity, and price columns.",
        }

    total_revenue = round(float(df["revenue"].sum()), 2)
    total_orders = int(len(df))
    average_order_value = round(total_revenue / total_orders, 2) if total_orders else 0.0
    overall_growth = _monthly_growth(df)

    # --- Product analytics ---
    product_stats = df.groupby("product").agg(
        total_quantity=("quantity", "sum"),
        total_revenue=("revenue", "sum"),
    ).reset_index()

    best_product = worst_product = highest_revenue_product = None
    if not product_stats.empty:
        best_row = product_stats.loc[product_stats["total_quantity"].idxmax()]
        worst_row = product_stats.loc[product_stats["total_quantity"].idxmin()]
        top_rev_row = product_stats.loc[product_stats["total_revenue"].idxmax()]
        best_product = {"name": best_row["product"], "units_sold": int(best_row["total_quantity"])}
        worst_product = {"name": worst_row["product"], "units_sold": int(worst_row["total_quantity"])}
        highest_revenue_product = {
            "name": top_rev_row["product"],
            "revenue": round(float(top_rev_row["total_revenue"]), 2),
        }

    # --- Regional analytics ---
    region_stats = df.groupby("region").agg(total_revenue=("revenue", "sum")).reset_index()
    region_growth = _monthly_growth(df, group_col="region")

    best_region = worst_region = None
    regional_revenue = {}
    if not region_stats.empty:
        best_r = region_stats.loc[region_stats["total_revenue"].idxmax()]
        worst_r = region_stats.loc[region_stats["total_revenue"].idxmin()]
        best_region = {"name": best_r["region"], "revenue": round(float(best_r["total_revenue"]), 2)}
        worst_region = {"name": worst_r["region"], "revenue": round(float(worst_r["total_revenue"]), 2)}
        regional_revenue = {
            row["region"]: round(float(row["total_revenue"]), 2) for _, row in region_stats.iterrows()
        }

    # --- Per-product growth (for recommendation rules) ---
    product_growth = _monthly_growth(df, group_col="product")

    # --- Category analytics (bucketed into 5 fixed groups) ---
    df["category_group"] = (
        df["category"].astype(str).str.strip().str.lower().map(CATEGORY_MAP).fillna("Others")
    )
    category_totals = df.groupby("category_group")["revenue"].sum()
    category_breakdown = {g: 0.0 for g in ["Electronics", "Clothing", "Beauty", "Home & Kitchen", "Others"]}
    for group, value in category_totals.items():
        category_breakdown[group] = round(float(value), 2)

    return {
        "has_data": True,
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "unique_customers": None,  # not trackable — no customer field in current dataset schema
        "average_order_value": average_order_value,
        "overall_growth_percent": overall_growth,
        "best_product": best_product,
        "worst_product": worst_product,
        "highest_revenue_product": highest_revenue_product,
        "best_region": best_region,
        "worst_region": worst_region,
        "regional_revenue": regional_revenue,
        "regional_growth_percent": region_growth,
        "product_growth_percent": product_growth,
        "category_breakdown": category_breakdown,
    }


def compute_profit_analysis(db: Session, dataset_id: int = None) -> dict:
    """Revenue - Cost = Profit, only if the uploaded dataset included a 'cost' column."""
    df = _load_records_df(db, dataset_id)
    if df.empty:
        return {"has_data": False, "message": "No sales data available yet."}

    query = db.query(SalesRecord)
    if dataset_id is not None:
        query = query.filter(SalesRecord.dataset_id == dataset_id)
    records = query.all()
    cost_values = [r.cost for r in records if r.cost is not None]

    if not cost_values:
        return {
            "has_cost_data": False,
            "message": "No cost data available. Upload a dataset with a 'cost' column to enable profit analysis.",
        }

    total_revenue = round(float(df["revenue"].sum()), 2)
    total_cost = sum(
        (r.cost or 0) * (r.quantity or 0)
        for r in records
        if r.cost is not None
    )
    total_cost = round(float(total_cost), 2)
    total_profit = round(total_revenue - total_cost, 2)
    margin_percent = round((total_profit / total_revenue) * 100, 1) if total_revenue else 0.0

    return {
        "has_cost_data": True,
        "total_revenue": total_revenue,
        "total_cost": total_cost,
        "total_profit": total_profit,
        "margin_percent": margin_percent,
    }


def compute_kpi_comparison(
    db: Session,
    dataset_id: int,
    current_start,
    current_end,
    previous_start,
    previous_end,
) -> dict:
    """Compare total revenue/orders between two date ranges (current vs previous period)."""
    current_df = _load_records_df(db, dataset_id, current_start, current_end)
    previous_df = _load_records_df(db, dataset_id, previous_start, previous_end)

    current_revenue = round(float(current_df["revenue"].sum()), 2) if not current_df.empty else 0.0
    previous_revenue = round(float(previous_df["revenue"].sum()), 2) if not previous_df.empty else 0.0
    current_orders = len(current_df)
    previous_orders = len(previous_df)

    revenue_change = (
        round(((current_revenue - previous_revenue) / previous_revenue) * 100, 1)
        if previous_revenue else 0.0
    )
    orders_change = (
        round(((current_orders - previous_orders) / previous_orders) * 100, 1)
        if previous_orders else 0.0
    )

    return {
        "current_revenue": current_revenue,
        "previous_revenue": previous_revenue,
        "revenue_change_percent": revenue_change,
        "current_orders": current_orders,
        "previous_orders": previous_orders,
        "orders_change_percent": orders_change,
    }