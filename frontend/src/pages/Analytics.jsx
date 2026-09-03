// src/pages/Analytics.jsx
import { useState } from "react";
import { FileDown } from "lucide-react";
import FilterBar from "../components/FilterBar";
import KPIComparison from "../components/KPIComparison";
import FilteredSummary from "../components/FilteredSummary";

export default function Analytics() {
  const [filters, setFilters] = useState({ period: "30d", region: "", category: "" });
  const [downloading, setDownloading] = useState(null);

  const downloadReport = async (format) => {
    setDownloading(format);
    const token = localStorage.getItem("aida_token");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/reports/${format}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `aida_report.${format === "excel" ? "xlsx" : format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Could not generate report.");
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Analytics</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Filter your data, compare periods, and download reports.
        </p>
      </div>

      <FilterBar onChange={setFilters} />

      <FilteredSummary filters={filters} />

      <KPIComparison period={filters.period} />

      <div className="card">
        <h3 className="card-title">Generate Report</h3>
        <div style={{ display: "flex", gap: 10 }}>
          {["pdf", "excel", "csv"].map((format) => (
            <button
              key={format}
              onClick={() => downloadReport(format)}
              disabled={downloading === format}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "10px 16px",
                borderRadius: 8,
                border: "1px solid var(--border-color)",
                background: "var(--bg-canvas)",
                cursor: downloading ? "not-allowed" : "pointer",
                fontSize: 14,
                textTransform: "uppercase",
              }}
            >
              <FileDown size={16} />
              {downloading === format ? "Generating..." : format}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}