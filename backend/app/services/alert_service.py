# app/services/alert_service.py

def generate_alerts(analytics: dict) -> list:
    """Rule-based detection of unusual patterns, turned into alert messages."""
    if not analytics.get("has_data"):
        return []

    alerts = []

    # Regional sales drops
    regional_growth = analytics.get("regional_growth_percent", {})
    for region, growth in regional_growth.items():
        if growth <= -15:
            alerts.append({"level": "critical", "icon": "🔴", "message": f"Sales dropped {abs(growth)}% in {region} region."})
        elif growth <= -10:
            alerts.append({"level": "warning", "icon": "🟠", "message": f"Sales declined {abs(growth)}% in {region} region — monitor closely."})

    # Product demand spikes and drops
    product_growth = analytics.get("product_growth_percent", {})
    for product, growth in product_growth.items():
        if growth >= 30:
            alerts.append({"level": "warning", "icon": "🟠", "message": f"Inventory risk detected for {product} — demand jumped {growth}%."})
        elif growth <= -20:
            alerts.append({"level": "critical", "icon": "🔴", "message": f"{product} sales dropped sharply ({abs(growth)}%) — investigate cause."})

    # Overall revenue drop
    overall_growth = analytics.get("overall_growth_percent", 0)
    if overall_growth <= -15:
        alerts.append({"level": "critical", "icon": "🔴", "message": f"Overall revenue dropped {abs(overall_growth)}% compared to last month."})

    if not alerts:
        alerts.append({"level": "info", "icon": "🟢", "message": "No unusual patterns detected — all metrics within normal range."})

    return alerts