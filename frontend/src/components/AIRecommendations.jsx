// src/components/AIRecommendations.jsx
import { useState, useEffect } from "react";
import axios from "axios";

export default function AIRecommendations() {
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
    <div className="card">
      <h3 className="card-title">AI Recommendations</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {loading ? (
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>Loading recommendations...</div>
        ) : (
          recommendations.map((text, i) => (
            <div key={i} style={{ borderLeft: "3px solid var(--accent)", paddingLeft: 12 }}>
              <div style={{ fontSize: 14 }}>{text}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}