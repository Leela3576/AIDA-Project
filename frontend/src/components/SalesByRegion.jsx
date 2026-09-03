// src/components/SalesByRegion.jsx
import { salesByRegion } from "../data/dashboardData";

export default function SalesByRegion() {
  const maxSales = Math.max(...salesByRegion.map((r) => r.sales));

  return (
    <div className="card">
      <h3 className="card-title">Sales by Region</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {salesByRegion.map((r) => {
          const percent = Math.round((r.sales / maxSales) * 100);
          return (
            <div key={r.region}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  marginBottom: 6,
                }}
              >
                <span>{r.region}</span>
                <span style={{ color: "var(--text-secondary)" }}>
                  ${r.sales.toLocaleString()}
                </span>
              </div>
              <div
                title={`${r.region}: $${r.sales.toLocaleString()} (${percent}% of top region)`}
                style={{
                  width: "100%",
                  height: 8,
                  borderRadius: 6,
                  background: "var(--bg-canvas)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${percent}%`,
                    height: "100%",
                    borderRadius: 6,
                    background: "var(--accent)",
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}