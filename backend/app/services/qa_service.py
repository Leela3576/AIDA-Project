# app/services/qa_service.py

def answer_question(question: str, analytics: dict, prediction: dict) -> str:
    """Rule-based Q&A: match keywords in the question to a real, data-backed answer."""
    q = question.lower()

    if not analytics.get("has_data"):
        return "No data has been uploaded yet. Please upload a dataset first."

    # Prediction-related questions
    if "predict" in q or "forecast" in q or "next month" in q:
        if prediction.get("has_prediction"):
            return (
                f"Predicted revenue for {prediction['predicted_month']} is "
                f"₹{prediction['predicted_revenue']:,.2f}, based on a {prediction['model']} "
                f"model trained on {prediction['months_used']} months of data."
            )
        return prediction.get("message", "Not enough data to make a prediction yet.")

    # Highest revenue product
    if "highest revenue" in q or ("which product" in q and "revenue" in q):
        p = analytics.get("highest_revenue_product")
        if p and analytics.get("total_revenue"):
            pct = (p["revenue"] / analytics["total_revenue"]) * 100
            return f"{p['name']} has the highest revenue. It contributes {pct:.1f}% of total revenue."

    # Total revenue
    if "total revenue" in q:
        return f"Total revenue is ₹{analytics['total_revenue']:,.2f}."

    # Best-performing region
    if ("best" in q or "top" in q) and "region" in q:
        r = analytics.get("best_region")
        if r:
            return f"{r['name']} region performs best, generating ₹{r['revenue']:,.2f} in revenue."

    # Why did sales decrease
    if "why" in q and ("decrease" in q or "decline" in q or "drop" in q):
        growth = analytics.get("overall_growth_percent", 0)
        if growth < 0:
            reasons = []
            worst_p = analytics.get("worst_product")
            worst_r = analytics.get("worst_region")
            if worst_p:
                reasons.append(f"{worst_p['name']} had the lowest sales volume")
            if worst_r:
                reasons.append(f"{worst_r['name']} region underperformed")
            reason_text = " and ".join(reasons) if reasons else "several contributing factors"
            return f"Revenue declined {abs(growth)}% compared with the previous month, largely due to {reason_text}."
        return "Revenue hasn't decreased recently — it's currently trending up."

    # Which product to promote
    if "promote" in q:
        p = analytics.get("highest_revenue_product")
        if p:
            return (
                f"Consider promoting {p['name']} — it already generates the most revenue "
                f"and shows strong demand."
            )

    # Sales trend
    if "trend" in q:
        growth = analytics.get("overall_growth_percent", 0)
        direction = "upward" if growth > 0 else "downward" if growth < 0 else "flat"
        return f"Sales are showing a {direction} trend, with {growth}% growth compared to the previous month."

    # Total orders
    if "total orders" in q or ("orders" in q and "how many" in q):
        return f"Total orders: {analytics['total_orders']}."

    # Average order value
    if "average order value" in q or "aov" in q:
        return f"The average order value is ₹{analytics['average_order_value']:,.2f}."

    # Fallback
    return (
        "I'm not sure how to answer that yet — try asking about total revenue, "
        "the best-performing product or region, sales trends, or next month's prediction."
    )