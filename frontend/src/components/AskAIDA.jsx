// src/components/AskAIDA.jsx
import { useState } from "react";
import axios from "axios";
import { Send } from "lucide-react";

export default function AskAIDA() {
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState([]);
  const [asking, setAsking] = useState(false);

  const handleAsk = async () => {
    if (!question.trim() || asking) return;

    const askedQuestion = question;
    setQuestion("");
    setAsking(true);
    setConversation((prev) => [...prev, { role: "user", text: askedQuestion }]);

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/ai-analyst/ask", {
        question: askedQuestion,
      });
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
    <div className="card">
      <h3 className="card-title">Ask AIDA</h3>

      {conversation.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12, maxHeight: 220, overflowY: "auto" }}>
          {conversation.map((msg, i) => (
            <div
              key={i}
              style={{
                fontSize: 13,
                padding: "8px 12px",
                borderRadius: 8,
                background: msg.role === "user" ? "var(--accent-soft)" : "var(--bg-canvas)",
                alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "85%",
              }}
            >
              {msg.text}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          placeholder="Ask a question about your data..."
          style={{
            flex: 1,
            padding: "10px 12px",
            borderRadius: 8,
            border: "1px solid var(--border-color)",
            fontSize: 14,
            outline: "none",
          }}
        />
        <button
          onClick={handleAsk}
          disabled={asking}
          style={{
            background: "var(--accent)",
            border: "none",
            borderRadius: 8,
            padding: "0 14px",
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
  );
}