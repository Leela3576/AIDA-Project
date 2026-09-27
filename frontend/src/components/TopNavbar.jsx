// src/components/TopNavbar.jsx
import { useNavigate } from "react-router-dom";
import { Search, Bell, Upload, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function TopNavbar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 32px",
        borderBottom: "1px solid var(--border-color)",
        background: "#fff",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "var(--bg-canvas)",
          border: "1px solid var(--border-color)",
          borderRadius: 8,
          padding: "8px 12px",
          width: 320,
        }}
      >
        <Search size={16} color="var(--text-secondary)" />
        <input
          placeholder="Search..."
          style={{
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 14,
            width: "100%",
          }}
        />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={() => navigate("/data-management")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "var(--accent)",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "8px 14px",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          <Upload size={16} />
          Upload Data
        </button>
        <Bell size={20} color="var(--text-secondary)" style={{ cursor: "pointer" }} />
        <button
          onClick={logout}
          title="Log out"
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}
        >
          <LogOut size={20} color="var(--text-secondary)" />
        </button>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "var(--accent-soft)",
            color: "var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          A
        </div>
      </div>
    </header>
  );
}