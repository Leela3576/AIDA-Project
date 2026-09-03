// src/components/KPIComparison.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function KPIComparison({ period }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios
      .get(`http://127.0.0.1:8000/api/analytics/compare?period=${period}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, [period]);

  if (!data) return null;

  const isUp = data.revenue_change_percent >= 0;

  return (
    <div className="card">
      <h3 className="card-title">Current vs Previous Period</h3>
      <div style={{ display: "flex", gap: 24 }}>
        <div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Revenue</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>₹{data.current_revenue.toLocaleString("en-IN")}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: isUp ? "var(--positive)" : "var(--negative)" }}>
            {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {data.revenue_change_percent}% vs previous
          </div>
        </div>
        <div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Orders</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{data.current_orders}</div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
            was {data.previous_orders} ({data.orders_change_percent}%)
          </div>
        </div>
      </div>
    </div>
  );
}