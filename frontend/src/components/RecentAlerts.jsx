// src/components/RecentAlerts.jsx
import { useState, useEffect } from "react";
import axios from "axios";

const LEVEL_COLORS = {
  critical: "var(--negative)",
  warning: "var(--warning)",
  info: "var(--positive)",
};

export default function RecentAlerts() {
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
    <div className="card">
      <h3 className="card-title">Recent Alerts</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {loading ? (
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>Checking for alerts...</div>
        ) : alerts.length === 0 ? (
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>No alerts to show.</div>
        ) : (
          alerts.map((alert, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <span style={{ fontSize: 16, lineHeight: 1 }}>{alert.icon}</span>
              <span style={{ fontSize: 14, color: LEVEL_COLORS[alert.level] || "var(--text-primary)" }}>
                {alert.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}