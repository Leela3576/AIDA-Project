// src/components/Sidebar.jsx
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Database, ShieldCheck, BarChart3, TrendingUp,
  Bot, Lightbulb, Bell, Users, Settings, FileText, Sparkles,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Database, label: "Data Management", path: "/data-management" },
  { icon: ShieldCheck, label: "Data Quality", path: "/data-quality" },
  { icon: BarChart3, label: "Analytics", path: "/analytics" },
  { icon: TrendingUp, label: "Predictions", path: "/predictions" },
  { icon: Bot, label: "AI Analyst", path: "/ai-analyst" },
  { icon: Lightbulb, label: "Recommendations", path: "/recommendations" },
  { icon: Bell, label: "Alerts", path: "/alerts" },
  { icon: Users, label: "Users", path: "/users" },
  { icon: Settings, label: "Settings", path: "/settings" },
  { icon: FileText, label: "Logs", path: "/logs" },
];

export default function Sidebar() {
  return (
    <aside
      style={{
        width: 220,
        background: "var(--bg-sidebar)",
        color: "#fff",
        padding: "24px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        overflowY: "auto",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 8px" }}>
        <Sparkles size={20} color="var(--accent)" />
        <span style={{ fontWeight: 700, fontSize: 18 }}>AIDA</span>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {navItems.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 8,
              fontSize: 14,
              textDecoration: "none",
              background: isActive ? "rgba(99,102,241,0.15)" : "transparent",
              color: isActive ? "#fff" : "#94A3B8",
            })}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}