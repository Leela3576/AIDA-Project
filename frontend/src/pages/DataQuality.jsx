// src/pages/DataQuality.jsx
import { useData } from "../context/DataContext";
import { CheckCircle2, AlertTriangle } from "lucide-react";

function MetricBar({ label, percent, invert }) {
  // invert=true means higher is better (e.g. completeness);
  // invert=false means lower is better (e.g. missing values)
  const good = invert ? percent >= 90 : percent <= 5;
  const okay = invert ? percent >= 70 : percent <= 15;
  const color = good ? "var(--positive)" : okay ? "var(--warning)" : "var(--negative)";

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
        <span>{label}</span>
        <span style={{ fontWeight: 600, color }}>{percent}%</span>
      </div>
      <div style={{ width: "100%", height: 8, borderRadius: 6, background: "var(--bg-canvas)", overflow: "hidden" }}>
        <div
          style={{
            width: `${Math.min(percent, 100)}%`,
            height: "100%",
            borderRadius: 6,
            background: color,
            transition: "width 0.4s ease",
          }}
        />
      </div>
    </div>
  );
}

export default function DataQuality() {
  const { qualityReport } = useData();

  if (!qualityReport) {
    return (
      <div className="card">
        <h3 className="card-title">Data Quality</h3>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
          No dataset has been uploaded yet. Go to Data Management to upload a file and see its quality report here.
        </p>
      </div>
    );
  }

  const {
    quality_score,
    missing_value_percent,
    duplicate_percent,
    invalid_percent,
    completeness_percent,
    rows,
    duplicate_rows,
    missing_values,
    invalid_records,
    outliers,
    empty_columns,
    type_issues,
    missing_required_columns,
  } = qualityReport;

  const scoreColor =
    quality_score >= 90 ? "var(--positive)" : quality_score >= 70 ? "var(--warning)" : "var(--negative)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Data Quality</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Automated quality evaluation of your most recently uploaded dataset ({rows} rows).
        </p>
      </div>

      <div className="card" style={{ textAlign: "center", padding: "32px 20px" }}>
        <div style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>
          Data Quality Score
        </div>
        <div style={{ fontSize: 48, fontWeight: 700, color: scoreColor }}>{quality_score}%</div>
      </div>

      <div className="grid-half">
        <div className="card">
          <h3 className="card-title">Quality Metrics</h3>
          <MetricBar label="Missing Values" percent={missing_value_percent} invert={false} />
          <MetricBar label="Duplicate Records" percent={duplicate_percent} invert={false} />
          <MetricBar label="Invalid Records" percent={invalid_percent} invert={false} />
          <MetricBar label="Data Completeness" percent={completeness_percent} invert={true} />
        </div>

        <div className="card">
          <h3 className="card-title">Detection Summary</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Missing values</span>
              <strong>{missing_values}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Duplicate rows</span>
              <strong>{duplicate_rows}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Invalid records</span>
              <strong>{invalid_records}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Outliers detected</span>
              <strong>{outliers}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Validation Checks</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
          {empty_columns.length === 0 && type_issues.length === 0 && missing_required_columns.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--positive)" }}>
              <CheckCircle2 size={16} />
              All validation checks passed — no empty columns, type issues, or missing required columns.
            </div>
          ) : (
            <>
              {empty_columns.length > 0 && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "var(--warning)" }}>
                  <AlertTriangle size={16} style={{ marginTop: 2, flexShrink: 0 }} />
                  Empty columns: {empty_columns.join(", ")}
                </div>
              )}
              {type_issues.length > 0 && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "var(--warning)" }}>
                  <AlertTriangle size={16} style={{ marginTop: 2, flexShrink: 0 }} />
                  Possible data-type issues: {type_issues.join(", ")}
                </div>
              )}
              {missing_required_columns.length > 0 && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "var(--negative)" }}>
                  <AlertTriangle size={16} style={{ marginTop: 2, flexShrink: 0 }} />
                  Missing required columns: {missing_required_columns.join(", ")}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}