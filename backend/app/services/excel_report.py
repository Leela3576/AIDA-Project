# app/services/excel_report.py
import io
import pandas as pd


def build_excel_report(report_data: dict) -> bytes:
    analytics = report_data["analytics"]
    buffer = io.BytesIO()

    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        if not analytics.get("has_data"):
            pd.DataFrame({"Message": [analytics.get("message", "No data available.")]}).to_excel(
                writer, sheet_name="Summary", index=False
            )
        else:
            summary_df = pd.DataFrame({
                "Metric": ["Total Revenue", "Total Orders", "Average Order Value", "Revenue Growth %"],
                "Value": [
                    analytics["total_revenue"],
                    analytics["total_orders"],
                    analytics["average_order_value"],
                    analytics["overall_growth_percent"],
                ],
            })
            summary_df.to_excel(writer, sheet_name="Summary", index=False)

            if analytics.get("regional_revenue"):
                pd.DataFrame(
                    list(analytics["regional_revenue"].items()), columns=["Region", "Revenue"]
                ).to_excel(writer, sheet_name="Regions", index=False)

            if analytics.get("category_breakdown"):
                pd.DataFrame(
                    list(analytics["category_breakdown"].items()), columns=["Category", "Revenue"]
                ).to_excel(writer, sheet_name="Categories", index=False)

            pd.DataFrame({"Insight": report_data["insights"]}).to_excel(writer, sheet_name="AI Insights", index=False)
            pd.DataFrame({"Recommendation": report_data["recommendations"]}).to_excel(
                writer, sheet_name="Recommendations", index=False
            )

    return buffer.getvalue()