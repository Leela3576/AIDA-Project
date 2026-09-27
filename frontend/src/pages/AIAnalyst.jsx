// src/pages/AIAnalyst.jsx
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Send, Bot, User, Trash2, Copy, Check } from "lucide-react";

const SUGGESTED_QUESTIONS = [
  "What is total revenue?",
  "Which product has the highest revenue?",
  "Which region performs best?",
  "Show sales trend.",
  "Predict next month's sales.",
];

const STORAGE_KEY = "aida_ai_analyst_history";

export default function AIAnalyst() {
  const [question, setQuestion] = useState("");
  const [conversation, setConversation] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [asking, setAsking] = useState(false);
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/datasets")
      .then((res) => setDatasets(res.data))
      .catch(() => setDatasets([]));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversation));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  const askQuestion = async (text) => {
    if (!text.trim() || asking) return;

    setQuestion("");
    setAsking(true);
    const timestamp = new Date().toISOString();
    setConversation((prev) => [...prev, { role: "user", text, timestamp }]);

    try {
      const params = selectedDataset ? `?dataset_id=${selectedDataset}` : "";
      const res = await axios.post(`http://127.0.0.1:8000/api/ai-analyst/ask${params}`, { question: text });
      setConversation((prev) => [
        ...prev,
        { role: "aida", text: res.data.answer, timestamp: new Date().toISOString() },
      ]);
    } catch {
      setConversation((prev) => [
        ...prev,
        {
          role: "aida",
          text: "Something went wrong answering that — please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const clearConversation = () => {
    if (window.confirm("Clear the entire conversation?")) {
      setConversation([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const copyAnswer = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const formatTime = (iso) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>AI Analyst</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            Ask questions about your business data in plain language.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {datasets.length > 0 && (
            <select
              value={selectedDataset}
              onChange={(e) => setSelectedDataset(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid var(--border-color)",
                fontSize: 13,
                background: "var(--bg-card)",
                color: "var(--text-primary)",
              }}
            >
              <option value="">Latest dataset</option>
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.filename} ({d.rows} rows)
                </option>
              ))}
            </select>
          )}
          {conversation.length > 0 && (
            <button
              onClick={clearConversation}
              title="Clear conversation"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid var(--border-color)",
                background: "var(--bg-card)",
                color: "var(--negative)",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              <Trash2 size={14} />
              Clear
            </button>
          )}
        </div>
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
                  color: "var(--text-primary)",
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
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, marginBottom: 16, maxHeight: 480, overflowY: "auto" }}>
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
              <div>
                <div
                  style={{
                    fontSize: 14,
                    padding: "10px 14px",
                    borderRadius: 10,
                    background: msg.role === "user" ? "var(--accent-soft)" : "var(--bg-canvas)",
                    color: "var(--text-primary)",
                    position: "relative",
                  }}
                >
                  {msg.text}
                  {msg.role === "aida" && (
                    <button
                      onClick={() => copyAnswer(msg.text, i)}
                      title="Copy answer"
                      style={{
                        marginLeft: 8,
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        verticalAlign: "middle",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {copiedIndex === i ? <Check size={13} color="var(--positive)" /> : <Copy size={13} />}
                    </button>
                  )}
                </div>
                {msg.timestamp && (
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--text-secondary)",
                      marginTop: 4,
                      textAlign: msg.role === "user" ? "right" : "left",
                    }}
                  >
                    {formatTime(msg.timestamp)}
                  </div>
                )}
              </div>
            </div>
          ))}
          {asking && (
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>AIDA is thinking...</div>
          )}
          <div ref={bottomRef} />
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
              background: "var(--bg-card)",
              color: "var(--text-primary)",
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