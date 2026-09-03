# app/services/recommendation_service.py

GROWTH_THRESHOLD = 15  # % change considered significant enough to act on


def generate_recommendations(analytics: dict) -> list:
    """Turn analytics patterns into actionable recommendations."""
    if not analytics.get("has_data"):
        return ["Upload a dataset to generate recommendations."]

    recommendations = []

    # Rule: rising product demand → increase inventory
    product_growth = analytics.get("product_growth_percent", {})
    for product, growth in product_growth.items():
        if growth >= GROWTH_THRESHOLD:
            recommendations.append(
                f"Increase inventory for {product} — demand is up {growth}% month-over-month."
            )
        elif growth <= -GROWTH_THRESHOLD:
            recommendations.append(
                f"Consider promotional pricing for {product} — sales are down {abs(growth)}%."
            )

    # Rule: best-growing region → focus marketing there
    regional_growth = analytics.get("regional_growth_percent", {})
    if regional_growth:
        top_region = max(regional_growth, key=regional_growth.get)
        if regional_growth[top_region] > 0:
            recommendations.append(
                f"Focus marketing efforts on {top_region} region — it has the highest growth "
                f"({regional_growth[top_region]}%)."
            )

    # Rule: weakest product overall → consider bundling or discounting
    worst_product = analytics.get("worst_product")
    if worst_product:
        recommendations.append(
            f"{worst_product['name']} has the lowest sales volume — consider bundling it "
            f"with a top-performing product to boost visibility."
        )

    # Rule: overall revenue declining → broader review
    overall_growth = analytics.get("overall_growth_percent", 0)
    if overall_growth < 0:
        recommendations.append(
            f"Overall revenue is down {abs(overall_growth)}% — review pricing and marketing "
            f"spend across underperforming regions and products."
        )

    if not recommendations:
        recommendations.append(
            "No significant action items detected — performance is stable across products and regions."
        )

    return recommendations[:6]  # cap to keep the list focused