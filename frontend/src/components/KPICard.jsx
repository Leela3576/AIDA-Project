// src/components/KPICard.jsx
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function KPICard({ label, value, change, trend }) {
  const isUp = trend === "up";
  return (
    <div className="card">
      <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          marginTop: 8,
          fontSize: 13,
          color: isUp ? "var(--positive)" : "var(--negative)",
        }}
      >
        {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        {change}
      </div>
    </div>
  );
}