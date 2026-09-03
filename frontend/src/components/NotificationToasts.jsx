// src/components/NotificationToasts.jsx
import { useAlertSocket } from "../hooks/useAlertSocket";

const LEVEL_COLORS = { critical: "var(--negative)", warning: "var(--warning)" };

export default function NotificationToasts() {
  const notifications = useAlertSocket();

  return (
    <div style={{ position: "fixed", top: 20, right: 20, display: "flex", flexDirection: "column", gap: 10, zIndex: 100 }}>
      {notifications.map((n) => (
        <div
          key={n.id}
          className="card"
          style={{
            width: 320,
            borderLeft: `4px solid ${LEVEL_COLORS[n.level] || "var(--accent)"}`,
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          <span style={{ fontSize: 18 }}>{n.icon}</span>
          <span style={{ fontSize: 13 }}>{n.message}</span>
        </div>
      ))}
    </div>
  );
}