// src/pages/DataManagement.jsx
import { useState } from "react";
import axios from "axios";
import { UploadCloud, FileCheck2, AlertCircle } from "lucide-react";
import { useData } from "../context/DataContext";

export default function DataManagement() {
  const { setQualityReport } = useData();
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | uploading | success | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setStatus("idle");
    setResult(null);
  };

    const handleUpload = async () => {
    if (!file) return;

    setStatus("uploading");
    setErrorMsg("");

    const formData = new FormData();
    formData.append("file", file);
    const token = localStorage.getItem("aida_token");

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      setResult(response.data);
      setQualityReport(response.data);
      setStatus("success");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.detail || "Something went wrong uploading the file."
      );
      setStatus("error");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Data Management</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Upload your business data as CSV, Excel, or JSON.
        </p>
      </div>

      <div className="card">
        <h3 className="card-title">Upload Data</h3>

        <label
          htmlFor="file-input"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            border: "2px dashed var(--border-color)",
            borderRadius: 10,
            padding: "40px 16px",
            cursor: "pointer",
            color: "var(--text-secondary)",
          }}
        >
          <UploadCloud size={28} color="var(--accent)" />
          <span style={{ fontSize: 14 }}>
            {file ? file.name : "Click to select a CSV, Excel, or JSON file"}
          </span>
          <input
            id="file-input"
            type="file"
            accept=".csv,.xlsx,.xls,.json"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
        </label>

        <button
          onClick={handleUpload}
          disabled={!file || status === "uploading"}
          style={{
            marginTop: 16,
            background: !file ? "var(--border-color)" : "var(--accent)",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "10px 18px",
            fontSize: 14,
            cursor: !file ? "not-allowed" : "pointer",
          }}
        >
          {status === "uploading" ? "Uploading..." : "Upload Data"}
        </button>

        {status === "success" && result && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 8,
              background: "#F0FDFA",
              border: "1px solid #99F6E4",
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
            }}
          >
            <FileCheck2 size={18} color="var(--positive)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13 }}>
              <strong>{result.filename}</strong> uploaded and analyzed successfully.
            </div>
          </div>
        )}

        {status === "success" && result && (
          <div className="grid-kpi" style={{ marginTop: 16 }}>
            <div className="card">
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Rows</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{result.rows}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Missing Values</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{result.missing_values}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Duplicates</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{result.duplicate_rows}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Quality Score</div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color:
                    result.quality_score >= 90
                      ? "var(--positive)"
                      : result.quality_score >= 70
                      ? "var(--warning)"
                      : "var(--negative)",
                }}
              >
                {result.quality_score}%
              </div>
            </div>
          </div>
        )}

        {status === "success" && result && (result.empty_columns.length > 0 || result.type_issues.length > 0) && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 8,
              background: "#FFFBEB",
              border: "1px solid #FDE68A",
              fontSize: 13,
            }}
          >
            {result.empty_columns.length > 0 && (
              <div>⚠ Empty columns detected: {result.empty_columns.join(", ")}</div>
            )}
            {result.type_issues.length > 0 && (
              <div style={{ marginTop: result.empty_columns.length > 0 ? 6 : 0 }}>
                ⚠ Possible type issues in: {result.type_issues.join(", ")}
              </div>
            )}
          </div>
        )}

        {status === "error" && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 8,
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
            }}
          >
            <AlertCircle size={18} color="var(--negative)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 13 }}>{errorMsg}</div>
          </div>
        )}
      </div>

      {result && (
        <div className="card">
          <h3 className="card-title">Preview (first 5 rows)</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr>
                  {Object.keys(result.preview[0] || {}).map((col) => (
                    <th
                      key={col}
                      style={{
                        textAlign: "left",
                        padding: "8px 12px",
                        borderBottom: "1px solid var(--border-color)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.preview.map((row, i) => (
                  <tr key={i}>
                    {Object.keys(row).map((col) => (
                      <td
                        key={col}
                        style={{ padding: "8px 12px", borderBottom: "1px solid var(--border-color)" }}
                      >
                        {String(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}