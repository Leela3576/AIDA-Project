// src/components/FilteredSummary.jsx
import { useState, useEffect } from "react";
import axios from "axios";

export default function FilteredSummary({ filters }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.region) params.append("region", filters.region);
    if (filters.category) params.append("category", filters.category);

    axios
      .get(`http://127.0.0.1:8000/api/analytics?${params.toString()}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [filters.region, filters.category]);

  if (loading) return <div className="card"><p style={{ fontSize: 14, color: "var(--text-secondary)" }}>Loading...</p></div>;
  if (!data || !data.has_data) return <div className="card"><p style={{ fontSize: 14, color: "var(--text-secondary)" }}>No matching data.</p></div>;

  return (
    <div className="grid-kpi">
      <div className="card">
        <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Filtered Revenue</div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>₹{data.total_revenue.toLocaleString("en-IN")}</div>
      </div>
      <div className="card">
        <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Filtered Orders</div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>{data.total_orders}</div>
      </div>
      <div className="card">
        <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Avg Order Value</div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>₹{data.average_order_value.toLocaleString("en-IN")}</div>
      </div>
      <div className="card">
        <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Top Product</div>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{data.highest_revenue_product?.name || "—"}</div>
      </div>
    </div>
  );
}