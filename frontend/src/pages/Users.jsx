// src/pages/Users.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { Trash2 } from "lucide-react";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    const token = localStorage.getItem("aida_token");
    axios
      .get("http://127.0.0.1:8000/api/users", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setUsers(res.data))
      .catch(() => setError("Could not load users (Admin access required)."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (userId, username) => {
    if (!window.confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    const token = localStorage.getItem("aida_token");
    try {
      await axios.delete(`http://127.0.0.1:8000/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch {
      alert("Could not delete user.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Users</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Manage accounts and roles. Admin access only.
        </p>
      </div>

      <div className="card">
        {loading && <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Loading...</p>}
        {error && <p style={{ color: "var(--negative)", fontSize: 14 }}>{error}</p>}
        {!loading && !error && (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                {["Username", "Email", "Role", ""].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left",
                      padding: "8px 12px",
                      borderBottom: "1px solid var(--border-color)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>{u.username}</td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>{u.email}</td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 12,
                        fontSize: 12,
                        background: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)", textAlign: "right" }}>
                    <Trash2
                      size={16}
                      color="var(--negative)"
                      style={{ cursor: "pointer" }}
                      onClick={() => handleDelete(u.id, u.username)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}