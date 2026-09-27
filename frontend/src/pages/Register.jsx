// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import PasswordInput from "../components/PasswordInput";
import { Sparkles } from "lucide-react";

function getPasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0-4
}

const STRENGTH_LABELS = ["Very weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["var(--negative)", "var(--negative)", "var(--warning)", "var(--positive)", "var(--positive)"];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "Viewer" });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const strength = getPasswordStrength(form.password);

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = "Username is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email address.";
    if (form.password.length < 6) errs.password = "Password must be at least 6 characters.";
    if (form.password !== confirmPassword) errs.confirmPassword = "Passwords don't match.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await axios.post("http://127.0.0.1:8000/api/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed.");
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
          Create an account to start uploading data, tracking analytics, and generating AI-driven insights.
        </p>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-canvas)", padding: "40px 0" }}>
        <form onSubmit={handleSubmit} className="card" style={{ width: 380 }}>
          <h2 style={{ marginTop: 0, marginBottom: 6 }}>Create an account</h2>
          <p style={{ margin: "0 0 20px", color: "var(--text-secondary)", fontSize: 14 }}>
            Get started with AIDA.
          </p>

          <label style={{ fontSize: 13, color: "var(--text-secondary)" }}>Username</label>
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            style={{ ...inputStyle, marginTop: 6, marginBottom: fieldErrors.username ? 4 : 14 }}
          />
          {fieldErrors.username && (
            <div style={{ color: "var(--negative)", fontSize: 12, marginBottom: 10 }}>{fieldErrors.username}</div>
          )}

          <label style={{ fontSize: 13, color: "var(--text-secondary)" }}>Email</label>
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            style={{ ...inputStyle, marginTop: 6, marginBottom: fieldErrors.email ? 4 : 14 }}
          />
          {fieldErrors.email && (
            <div style={{ color: "var(--negative)", fontSize: 12, marginBottom: 10 }}>{fieldErrors.email}</div>
          )}

          <label style={{ fontSize: 13, color: "var(--text-secondary)" }}>Password</label>
          <div style={{ marginTop: 6 }}>
            <PasswordInput
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {form.password && (
            <div style={{ marginTop: 6, marginBottom: 4 }}>
              <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: 4,
                      borderRadius: 2,
                      background: i < strength ? STRENGTH_COLORS[strength] : "var(--border-color)",
                    }}
                  />
                ))}
              </div>
              <div style={{ fontSize: 12, color: STRENGTH_COLORS[strength] }}>{STRENGTH_LABELS[strength]}</div>
            </div>
          )}
          {fieldErrors.password && (
            <div style={{ color: "var(--negative)", fontSize: 12, marginTop: 4, marginBottom: 10 }}>{fieldErrors.password}</div>
          )}

          <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginTop: 14 }}>Confirm password</label>
          <div style={{ marginTop: 6, marginBottom: fieldErrors.confirmPassword ? 4 : 14 }}>
            <PasswordInput value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>
          {fieldErrors.confirmPassword && (
            <div style={{ color: "var(--negative)", fontSize: 12, marginBottom: 10 }}>{fieldErrors.confirmPassword}</div>
          )}

          <label style={{ fontSize: 13, color: "var(--text-secondary)" }}>Role</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            style={{ ...inputStyle, marginTop: 6, marginBottom: 16 }}
          >
            <option value="Viewer">Viewer</option>
            <option value="Analyst">Analyst</option>
            <option value="Admin">Admin</option>
          </select>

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
            {submitting ? "Creating account..." : "Register"}
          </button>

          <p style={{ fontSize: 13, textAlign: "center", marginTop: 18, color: "var(--text-secondary)" }}>
            Already have an account? <Link to="/login" style={{ color: "var(--accent)" }}>Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}