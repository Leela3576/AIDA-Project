// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(username, password);
      navigate("/dashboard");
    } catch {
      setError("Incorrect username or password.");
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "var(--bg-canvas)" }}>
      <form onSubmit={handleSubmit} className="card" style={{ width: 360 }}>
        <h2 style={{ marginTop: 0 }}>Log in to AIDA</h2>
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: 8, border: "1px solid var(--border-color)" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: 8, border: "1px solid var(--border-color)" }}
        />
        {error && <div style={{ color: "var(--negative)", fontSize: 13, marginBottom: 10 }}>{error}</div>}
        <button type="submit" style={{ width: "100%", padding: 10, background: "var(--accent)", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>
          Log In
        </button>
        <p style={{ fontSize: 13, textAlign: "center", marginTop: 12 }}>
          No account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}