// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import { Sparkles } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!username.trim()) errs.username = "Username is required.";
    if (!password) errs.password = "Password is required.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      localStorage.setItem("aida_remember_username", rememberMe ? username.trim() : "");
      navigate("/dashboard");
    } catch {
      setError("Incorrect username or password.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 8,
    border: "1px solid var(--border-color)",
    fontSize: 14,
    background: "var(--bg-canvas)",
    color: "var(--text-primary)",
    boxSizing: "border-box",
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <div
        style={{
          flex: 1,
          background: "var(--bg-sidebar)",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 60px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <Sparkles size={28} color="var(--accent)" />
          <span style={{ fontSize: 28, fontWeight: 700 }}>AIDA</span>
        </div>
        <p style={{ fontSize: 16, color: "#A8A29E", maxWidth: 380, lineHeight: 1.6 }}>
          AI-driven analytics, predictions, and recommendations — all from your own business data.
        </p>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-canvas)" }}>
        <form onSubmit={handleSubmit} className="card" style={{ width: 380 }}>
          <h2 style={{ marginTop: 0, marginBottom: 6 }}>Welcome back</h2>
          <p style={{ margin: "0 0 20px", color: "var(--text-secondary)", fontSize: 14 }}>
            Log in to your AIDA account.
          </p>

          <label style={{ fontSize: 13, color: "var(--text-secondary)" }}>Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ ...inputStyle, marginTop: 6, marginBottom: fieldErrors.username ? 4 : 14 }}
          />
          {fieldErrors.username && (
            <div style={{ color: "var(--negative)", fontSize: 12, marginBottom: 10 }}>{fieldErrors.username}</div>
          )}

          <label style={{ fontSize: 13, color: "var(--text-secondary)" }}>Password</label>
          <div style={{ marginTop: 6, marginBottom: fieldErrors.password ? 4 : 14 }}>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {fieldErrors.password && (
            <div style={{ color: "var(--negative)", fontSize: 12, marginBottom: 10 }}>{fieldErrors.password}</div>
          )}

          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-secondary)", marginBottom: 16, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ cursor: "pointer" }}
            />
            Remember my username
          </label>

          {error && <div style={{ color: "var(--negative)", fontSize: 13, marginBottom: 14 }}>{error}</div>}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              padding: 12,
              background: "var(--accent)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: submitting ? "not-allowed" : "pointer",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {submitting ? "Logging in..." : "Log In"}
          </button>

          <p style={{ fontSize: 13, textAlign: "center", marginTop: 18, color: "var(--text-secondary)" }}>
            No account? <Link to="/register" style={{ color: "var(--accent)" }}>Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}