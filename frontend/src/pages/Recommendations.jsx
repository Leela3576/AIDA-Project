// src/pages/Recommendations.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { Lightbulb } from "lucide-react";

export default function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/recommendations")
      .then((res) => setRecommendations(res.data.recommendations))
      .catch(() => setRecommendations(["Could not load recommendations."]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Recommendations</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Actionable next steps generated from your current analytics.
        </p>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Loading...</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {recommendations.map((text, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Lightbulb size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 14 }}>{text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}