// src/pages/Settings.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, logout } = useAuth();

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [saving, setSaving] = useState(false);

  // Notification preference
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    localStorage.getItem("aida_notifications_enabled") !== "false"
  );

  // Theme preference
  const [theme, setTheme] = useState(localStorage.getItem("aida_theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("aida_theme", theme);
  }, [theme]);

  const toggleNotifications = () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    localStorage.setItem("aida_notifications_enabled", String(next));
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation don't match.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    setSaving(true);
    const token = localStorage.getItem("aida_token");
    try {
      await axios.put(
        "http://127.0.0.1:8000/api/auth/me/password",
        { current_password: currentPassword, new_password: newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPasswordMsg("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err.response?.data?.detail || "Could not update password.");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid var(--border-color)",
    fontSize: 14,
    marginBottom: 10,
    background: "var(--bg-card)",
    color: "var(--text-primary)",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Settings</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Manage your account, preferences, and appearance.
        </p>
      </div>

      <div className="grid-half">
        {/* Account info */}
        <div className="card">
          <h3 className="card-title">Account</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)" }}>Username</span>
              <strong>{user?.username || "—"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)" }}>Email</span>
              <strong>{user?.email || "—"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)" }}>Role</span>
              <strong>{user?.role || "—"}</strong>
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              marginTop: 20,
              padding: "10px 16px",
              background: "var(--negative)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Log Out
          </button>
        </div>

        {/* Preferences */}
        <div className="card">
          <h3 className="card-title">Preferences</h3>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14 }}>Theme</div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>Light or dark appearance</div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["light", "dark"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 20,
                    border: "1px solid var(--border-color)",
                    background: theme === t ? "var(--accent)" : "var(--bg-canvas)",
                    color: theme === t ? "#fff" : "var(--text-primary)",
                    fontSize: 13,
                    cursor: "pointer",
                    textTransform: "capitalize",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 14 }}>Live Alert Notifications</div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>Show real-time alert toasts</div>
            </div>
            <button
              onClick={toggleNotifications}
              style={{
                width: 44,
                height: 24,
                borderRadius: 12,
                border: "none",
                background: notificationsEnabled ? "var(--accent)" : "var(--border-color)",
                position: "relative",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: "#fff",
                  position: "absolute",
                  top: 3,
                  left: notificationsEnabled ? 23 : 3,
                  transition: "left 0.2s ease",
                }}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Password change */}
      <div className="card" style={{ maxWidth: 420 }}>
        <h3 className="card-title">Change Password</h3>
        <form onSubmit={handlePasswordChange}>
          <input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            style={inputStyle}
            required
          />
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={inputStyle}
            required
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={inputStyle}
            required
          />

          {passwordError && (
            <div style={{ color: "var(--negative)", fontSize: 13, marginBottom: 10 }}>{passwordError}</div>
          )}
          {passwordMsg && (
            <div style={{ color: "var(--positive)", fontSize: 13, marginBottom: 10 }}>{passwordMsg}</div>
          )}

          <button
            type="submit"
            disabled={saving}
            style={{
              width: "100%",
              padding: 10,
              background: "var(--accent)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: saving ? "not-allowed" : "pointer",
              fontSize: 14,
            }}
          >
            {saving ? "Saving..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}