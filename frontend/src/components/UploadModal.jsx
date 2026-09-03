// src/components/UploadModal.jsx
import { X } from "lucide-react";

export default function UploadModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ width: 420 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>Upload Dataset</h3>
          <X size={18} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div
          style={{
            border: "2px dashed var(--border-color)",
            borderRadius: 10,
            padding: "32px 16px",
            textAlign: "center",
            color: "var(--text-secondary)",
            fontSize: 14,
          }}
        >
          Drag and drop a CSV file here, or click to browse.
          <br />
          <span style={{ fontSize: 12 }}>(Mock only — file handling comes in a later module)</span>
        </div>
      </div>
    </div>
  );
}