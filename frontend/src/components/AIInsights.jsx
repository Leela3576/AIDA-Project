// src/components/AIInsights.jsx
import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import axios from "axios";

export default function AIInsights() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/ai-analyst")
      .then((res) => setInsights(res.data.insights))
      .catch(() => setInsights(["Could not load AI insights."]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="card" style={{ background: "var(--accent-soft)", border: "1px solid #C7D2FE" }}>
      <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Sparkles size={16} color="var(--accent)" />
        AI Insights
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {loading ? (
          <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>Generating insights...</div>
        ) : (
          insights.map((text, i) => (
            <div key={i} style={{ fontSize: 14, color: "var(--text-primary)" }}>
              • {text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}