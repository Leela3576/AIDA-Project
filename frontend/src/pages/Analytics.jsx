// src/pages/Analytics.jsx
import { useState, useEffect } from "react";
import { FileDown } from "lucide-react";
import axios from "axios";
import FilterBar from "../components/FilterBar";
import KPIComparison from "../components/KPIComparison";
import FilteredSummary from "../components/FilteredSummary";

export default function Analytics() {
  const [filters, setFilters] = useState({ period: "30d", region: "", category: "" });
  const [downloading, setDownloading] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState("");

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/datasets").then((res) => setDatasets(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = selectedDataset ? `?dataset_id=${selectedDataset}` : "";
    axios.get(`http://127.0.0.1:8000/api/analytics${params}`).then((res) => setBreakdown(res.data)).catch(() => {});
  }, [selectedDataset]);

  const downloadReport = async (format) => {
    setDownloading(format);
    const token = localStorage.getItem("aida_token");
    try {
      const params = selectedDataset ? `?dataset_id=${selectedDataset}` : "";
      const response = await fetch(`http://127.0.0.1:8000/api/reports/${format}${params}`, {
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Analytics</h1>
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            Filter your data, compare periods, and download reports.
          </p>
        </div>
        {datasets.length > 0 && (
          <select
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-color)", fontSize: 13, background: "var(--bg-card)", color: "var(--text-primary)" }}
          >
            <option value="">Latest dataset</option>
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>{d.filename} ({d.rows} rows)</option>
            ))}
          </select>
        )}
      </div>

      <FilterBar onChange={setFilters} />
      <FilteredSummary filters={filters} />
      <KPIComparison period={filters.period} />

      {breakdown?.has_data && (
        <div className="grid-half">
          <div className="card">
            <h3 className="card-title">Revenue by Region</h3>
            {Object.entries(breakdown.regional_revenue).map(([region, revenue]) => (
              <div key={region} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14, borderBottom: "1px solid var(--border-color)" }}>
                <span>{region}</span>
                <strong>₹{revenue.toLocaleString("en-IN")}</strong>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 className="card-title">Revenue by Category</h3>
            {Object.entries(breakdown.category_breakdown).map(([cat, revenue]) => (
              <div key={cat} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14, borderBottom: "1px solid var(--border-color)" }}>
                <span>{cat}</span>
                <strong>₹{revenue.toLocaleString("en-IN")}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="card-title">Generate Report</h3>
        <div style={{ display: "flex", gap: 10 }}>
          {["pdf", "excel", "csv"].map((format) => (
            <button
              key={format}
              onClick={() => downloadReport(format)}
              disabled={downloading === format}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", borderRadius: 8, border: "1px solid var(--border-color)", background: "var(--bg-card)", color: "var(--text-primary)", cursor: downloading ? "not-allowed" : "pointer", fontSize: 14, textTransform: "uppercase" }}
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