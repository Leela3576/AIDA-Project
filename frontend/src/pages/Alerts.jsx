// src/pages/Alerts.jsx
import { useState, useEffect } from "react";
import axios from "axios";

const LEVEL_COLORS = {
  critical: "var(--negative)",
  warning: "var(--warning)",
  info: "var(--positive)",
};

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/alerts")
      .then((res) => setAlerts(res.data.alerts))
      .catch(() => setAlerts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Alerts</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Automatically detected unusual patterns in your business data.
        </p>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Checking for alerts...</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {alerts.map((alert, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 12,
                  padding: 14,
                  borderRadius: 8,
                  background: "var(--bg-canvas)",
                  border: `1px solid ${LEVEL_COLORS[alert.level] || "var(--border-color)"}`,
                }}
              >
                <span style={{ fontSize: 18 }}>{alert.icon}</span>
                <span style={{ fontSize: 14 }}>{alert.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}