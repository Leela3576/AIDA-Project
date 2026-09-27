// src/pages/Predictions.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { TrendingUp, Package } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot,
} from "recharts";

function formatINR(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function Predictions() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [inventory, setInventory] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/datasets").then((res) => setDatasets(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = selectedDataset ? `?dataset_id=${selectedDataset}` : "";

    Promise.all([
      axios.get(`http://127.0.0.1:8000/api/predictions${params}`),
      axios.get(`http://127.0.0.1:8000/api/predictions/history${params}`),
      axios.get(`http://127.0.0.1:8000/api/predictions/inventory${params}`),
    ])
      .then(([predRes, histRes, invRes]) => {
        setData(predRes.data);
        setHistory(histRes.data.history);
        setInventory(invRes.data);
      })
      .catch(() => setData({ has_prediction: false, message: "Could not load predictions." }))
      .finally(() => setLoading(false));
  }, [selectedDataset]);

  if (loading) {
    return <p style={{ color: "var(--text-secondary)" }}>Loading predictions...</p>;
  }

  const chartData = data?.has_prediction
    ? [...history, { month: data.predicted_month, revenue: null, predicted: data.predicted_revenue }]
    : history;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Predictions</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            Forecasts generated from your uploaded sales history.
          </p>
        </div>
        {datasets.length > 0 && (
          <select
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid var(--border-color)",
              fontSize: 13,
              background: "var(--bg-card)",
              color: "var(--text-primary)",
            }}
          >
            <option value="">Latest dataset</option>
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>{d.filename} ({d.rows} rows)</option>
            ))}
          </select>
        )}
      </div>

      {!data?.has_prediction ? (
        <div className="card">
          <h3 className="card-title">Revenue Forecast</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{data?.message}</p>
        </div>
      ) : (
        <>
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
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 6 }}>
              Expected range: {formatINR(Math.max(0, data.predicted_revenue - data.evaluation.mean_absolute_error))}
              {" – "}
              {formatINR(data.predicted_revenue + data.evaluation.mean_absolute_error)}
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">Revenue Trend & Forecast</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--text-secondary)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--text-secondary)" />
                <Tooltip formatter={(value) => (value != null ? formatINR(value) : "—")} />
                <Line type="monotone" dataKey="revenue" name="Actual" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} connectNulls={false} />
                <Line type="monotone" dataKey="predicted" name="Predicted" stroke="var(--positive)" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="card-title">Model Evaluation</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Model</span><strong>{data.model}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Months of history used</span><strong>{data.months_used}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Evaluation method</span><strong>{data.evaluation.method}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Mean Absolute Error</span><strong>{formatINR(data.evaluation.mean_absolute_error)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>R² Score</span>
                <strong>{data.evaluation.r2_score !== null ? data.evaluation.r2_score : "N/A — needs more data"}</strong>
              </div>
              <div style={{ marginTop: 8, padding: 10, borderRadius: 8, background: "var(--accent-soft)", color: "var(--text-secondary)", fontSize: 13 }}>
                {data.evaluation.note}
              </div>
            </div>
          </div>
        </>
      )}

      {inventory?.has_forecast && (
        <div className="card">
          <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Package size={16} color="var(--accent)" />
            Inventory Demand Forecast (Next Month)
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "8px 12px", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>Product</th>
                <th style={{ textAlign: "right", padding: "8px 12px", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>Predicted Units</th>
              </tr>
            </thead>
            <tbody>
              {inventory.forecasts.map((f) => (
                <tr key={f.product}>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>{f.product}</td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)", textAlign: "right" }}>
                    {f.predicted_units_next_month}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}