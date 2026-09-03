// src/pages/Logs.jsx
import { useState, useEffect } from "react";
import axios from "axios";

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("aida_token");
    axios
      .get("http://127.0.0.1:8000/api/logs", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setLogs(res.data.logs))
      .catch(() => setError("Could not load logs (Admin access required)."));
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Audit Logs</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Recent account and data activity.
        </p>
      </div>
      <div className="card">
        {error && <p style={{ color: "var(--negative)", fontSize: 14 }}>{error}</p>}
        {!error && (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                {["Time", "User", "Action", "Detail"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 12px", borderBottom: "1px solid var(--border-color)", color: "var(--text-secondary)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>{new Date(l.timestamp).toLocaleString()}</td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>{l.username || "—"}</td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>{l.action}</td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>{l.detail || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}