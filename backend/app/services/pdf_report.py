# app/services/pdf_report.py
import io
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle


def build_pdf_report(report_data: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    elements = []

    analytics = report_data["analytics"]
    prediction = report_data["prediction"]
    insights = report_data["insights"]
    recommendations = report_data["recommendations"]

    elements.append(Paragraph("AIDA Business Analytics Report", styles["Title"]))
    elements.append(Spacer(1, 16))

    if not analytics.get("has_data"):
        elements.append(Paragraph(analytics.get("message", "No data available."), styles["Normal"]))
        doc.build(elements)
        return buffer.getvalue()

    # --- KPI summary table ---
    kpi_data = [
        ["Metric", "Value"],
        ["Total Revenue", f"₹{analytics['total_revenue']:,.2f}"],
        ["Total Orders", str(analytics["total_orders"])],
        ["Average Order Value", f"₹{analytics['average_order_value']:,.2f}"],
        ["Revenue Growth", f"{analytics['overall_growth_percent']}%"],
    ]
    kpi_table = Table(kpi_data, colWidths=[220, 220])
    kpi_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#6366F1")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(Paragraph("Key Metrics", styles["Heading2"]))
    elements.append(kpi_table)
    elements.append(Spacer(1, 16))

    # --- Top products ---
    if analytics.get("highest_revenue_product"):
        elements.append(Paragraph("Top Product", styles["Heading2"]))
        p = analytics["highest_revenue_product"]
        elements.append(Paragraph(f"{p['name']} — ₹{p['revenue']:,.2f} in revenue", styles["Normal"]))
        elements.append(Spacer(1, 12))

    # --- Regions ---
    if analytics.get("regional_revenue"):
        elements.append(Paragraph("Revenue by Region", styles["Heading2"]))
        region_data = [["Region", "Revenue"]] + [
            [r, f"₹{v:,.2f}"] for r, v in analytics["regional_revenue"].items()
        ]
        region_table = Table(region_data, colWidths=[220, 220])
        region_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#14B8A6")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
        ]))
        elements.append(region_table)
        elements.append(Spacer(1, 16))

    # --- Categories ---
    if analytics.get("category_breakdown"):
        elements.append(Paragraph("Revenue by Category", styles["Heading2"]))
        cat_data = [["Category", "Revenue"]] + [
            [c, f"₹{v:,.2f}"] for c, v in analytics["category_breakdown"].items()
        ]
        cat_table = Table(cat_data, colWidths=[220, 220])
        cat_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F59E0B")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
        ]))
        elements.append(cat_table)
        elements.append(Spacer(1, 16))

    # --- Prediction ---
    elements.append(Paragraph("Prediction", styles["Heading2"]))
    if prediction.get("has_prediction"):
        elements.append(Paragraph(
            f"Predicted revenue for {prediction['predicted_month']}: ₹{prediction['predicted_revenue']:,.2f} "
            f"(MAE: ₹{prediction['evaluation']['mean_absolute_error']:,.2f})",
            styles["Normal"],
        ))
    else:
        elements.append(Paragraph(prediction.get("message", "Not available."), styles["Normal"]))
    elements.append(Spacer(1, 16))

    # --- Insights ---
    elements.append(Paragraph("AI Insights", styles["Heading2"]))
    for text in insights:
        elements.append(Paragraph(f"• {text}", styles["Normal"]))
    elements.append(Spacer(1, 16))

    # --- Recommendations ---
    elements.append(Paragraph("Recommendations", styles["Heading2"]))
    for text in recommendations:
        elements.append(Paragraph(f"• {text}", styles["Normal"]))

    doc.build(elements)
    return buffer.getvalue()