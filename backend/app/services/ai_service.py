# app/services/ai_service.py

def generate_insights(analytics: dict) -> list:
    """Turn a computed analytics dict into a list of human-readable insight sentences."""
    if not analytics.get("has_data"):
        return ["Upload a dataset to generate AI insights."]

    insights = []

    # Rule: revenue growth
    growth = analytics.get("overall_growth_percent", 0)
    if growth > 10:
        insights.append(f"Revenue has increased significantly, up {growth}% compared with the previous month.")
    elif growth > 0:
        insights.append(f"Revenue grew {growth}% compared with the previous month.")
    elif growth < -10:
        insights.append(f"Revenue has dropped sharply, down {abs(growth)}% compared with the previous month.")
    elif growth < 0:
        insights.append(f"Revenue declined {abs(growth)}% compared with the previous month.")
    else:
        insights.append("Revenue was flat compared with the previous month.")

    # Rule: top-performing product
    highest_revenue_product = analytics.get("highest_revenue_product")
    if highest_revenue_product:
        insights.append(
            f"{highest_revenue_product['name']} is your top-performing product by revenue "
            f"({highest_revenue_product['revenue']:,.2f} generated)."
        )

    # Rule: weakest product
    worst_product = analytics.get("worst_product")
    if worst_product:
        insights.append(
            f"{worst_product['name']} has the lowest sales volume "
            f"({worst_product['units_sold']} units) and may need attention."
        )

    # Rule: best-performing region
    best_region = analytics.get("best_region")
    if best_region:
        insights.append(
            f"{best_region['name']} region is currently performing best, "
            f"generating {best_region['revenue']:,.2f} in revenue."
        )

    # Rule: underperforming region
    worst_region = analytics.get("worst_region")
    if worst_region and best_region and worst_region["name"] != best_region["name"]:
        insights.append(
            f"{worst_region['name']} region is underperforming relative to other regions "
            f"and may benefit from targeted attention."
        )

    # Rule: average order value
    aov = analytics.get("average_order_value")
    if aov:
        insights.append(f"Average order value currently stands at ₹{aov:,.2f}.")

    return insights