// src/pages/AIAnalyst.jsx
import { useState } from "react";
import axios from "axios";
import { Send, Bot, User } from "lucide-react";

const SUGGESTED_QUESTIONS = [
  "What is total revenue?",
  "Which product has the highest revenue?",
  "Which region performs best?",
  "Show sales trend.",
  "Predict next month's sales.",
];

export default function AIAnalyst() {
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const [asking, setAsking] = useState(false);

  const askQuestion = async (text) => {
    if (!text.trim() || asking) return;

    setQuestion("");
    setAsking(true);
    setConversation((prev) => [...prev, { role: "user", text }]);

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/ai-analyst/ask", { question: text });
      setConversation((prev) => [...prev, { role: "aida", text: res.data.answer }]);
    } catch {
      setConversation((prev) => [
        ...prev,
        { role: "aida", text: "Something went wrong answering that — please try again." },
      ]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>AI Analyst</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Ask questions about your business data in plain language.
        </p>
      </div>

      {conversation.length === 0 && (
        <div className="card">
          <h3 className="card-title">Try asking</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => askQuestion(q)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 20,
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-canvas)",
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ minHeight: 300, display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
          {conversation.map((msg, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 10,
                alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                maxWidth: "80%",
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: msg.role === "user" ? "var(--accent-soft)" : "var(--accent)",
                  color: msg.role === "user" ? "var(--accent)" : "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
              </div>
              <div
                style={{
                  fontSize: 14,
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: msg.role === "user" ? "var(--accent-soft)" : "var(--bg-canvas)",
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {asking && (
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>AIDA is thinking...</div>
          )}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askQuestion(question)}
            placeholder="Ask about revenue, products, regions, trends, or predictions..."
            style={{
              flex: 1,
              padding: "12px 14px",
              borderRadius: 8,
              border: "1px solid var(--border-color)",
              fontSize: 14,
              outline: "none",
            }}
          />
          <button
            onClick={() => askQuestion(question)}
            disabled={asking}
            style={{
              background: "var(--accent)",
              border: "none",
              borderRadius: 8,
              padding: "0 18px",
              color: "#fff",
              cursor: asking ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}