// src/components/FilterBar.jsx
import { useState } from "react";

const PRESETS = [
  { label: "Today", value: "today" },
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "6 Months", value: "6m" },
  { label: "1 Year", value: "1y" },
];

export default function FilterBar({ onChange }) {
  const [period, setPeriod] = useState("30d");
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState("");

  const apply = (updates) => {
    const next = { period, region, category, ...updates };
    setPeriod(next.period);
    setRegion(next.region);
    setCategory(next.category);
    onChange(next);
  };

  return (
    <div className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      {PRESETS.map((p) => (
        <button
          key={p.value}
          onClick={() => apply({ period: p.value })}
          style={{
            padding: "6px 12px",
            borderRadius: 20,
            border: "1px solid var(--border-color)",
            background: period === p.value ? "var(--accent)" : "var(--bg-canvas)",
            color: period === p.value ? "#fff" : "var(--text-primary)",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          {p.label}
        </button>
      ))}

      <select
        value={region}
        onChange={(e) => apply({ region: e.target.value })}
        style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid var(--border-color)", fontSize: 13 }}
      >
        <option value="">All Regions</option>
        <option value="North">North</option>
        <option value="South">South</option>
        <option value="East">East</option>
        <option value="West">West</option>
      </select>

      <select
        value={category}
        onChange={(e) => apply({ category: e.target.value })}
        style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid var(--border-color)", fontSize: 13 }}
      >
        <option value="">All Categories</option>
        <option value="Electronics">Electronics</option>
        <option value="Clothing">Clothing</option>
        <option value="Beauty">Beauty</option>
        <option value="Home & Kitchen">Home & Kitchen</option>
      </select>
    </div>
  );
}