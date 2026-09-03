// src/pages/Predictions.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { TrendingUp } from "lucide-react";

function formatINR(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function Predictions() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/predictions")
      .then((res) => setData(res.data))
      .catch(() => setData({ has_prediction: false, message: "Could not load predictions." }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p style={{ color: "var(--text-secondary)" }}>Loading predictions...</p>;
  }

  if (!data.has_prediction) {
    return (
      <div className="card">
        <h3 className="card-title">Predictions</h3>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{data.message}</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Predictions</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Forecast generated using {data.model} on {data.months_used} months of history.
        </p>
      </div>

      <div className="card" style={{ textAlign: "center", padding: "32px 20px" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 8 }}>
          <TrendingUp size={18} color="var(--accent)" />
          <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Predicted Revenue — {data.predicted_month}
          </span>
        </div>
        <div style={{ fontSize: 42, fontWeight: 700, color: "var(--accent)" }}>
          {formatINR(data.predicted_revenue)}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Model Evaluation</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Evaluation method</span>
            <strong>{data.evaluation.method}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Mean Absolute Error</span>
            <strong>{formatINR(data.evaluation.mean_absolute_error)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>R² Score</span>
            <strong>{data.evaluation.r2_score !== null ? data.evaluation.r2_score : "N/A — needs more data"}</strong>
          </div>
          <div
            style={{
              marginTop: 8,
              padding: 10,
              borderRadius: 8,
              background: "#FFFBEB",
              border: "1px solid #FDE68A",
              color: "var(--text-secondary)",
              fontSize: 13,
            }}
          >
            {data.evaluation.note}
          </div>
        </div>
      </div>
    </div>
  );
}