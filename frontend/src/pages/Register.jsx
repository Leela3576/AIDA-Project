// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "Viewer" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await axios.post("http://127.0.0.1:8000/api/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed.");
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "var(--bg-canvas)" }}>
      <form onSubmit={handleSubmit} className="card" style={{ width: 360 }}>
        <h2 style={{ marginTop: 0 }}>Create an AIDA account</h2>
        <input name="username" placeholder="Username" value={form.username} onChange={handleChange} style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: 8, border: "1px solid var(--border-color)" }} />
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: 8, border: "1px solid var(--border-color)" }} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: 8, border: "1px solid var(--border-color)" }} />
        <select name="role" value={form.role} onChange={handleChange} style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: 8, border: "1px solid var(--border-color)" }}>
          <option value="Viewer">Viewer</option>
          <option value="Analyst">Analyst</option>
          <option value="Admin">Admin</option>
        </select>
        {error && <div style={{ color: "var(--negative)", fontSize: 13, marginBottom: 10 }}>{error}</div>}
        <button type="submit" style={{ width: "100%", padding: 10, background: "var(--accent)", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>
          Register
        </button>
        <p style={{ fontSize: 13, textAlign: "center", marginTop: 12 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}