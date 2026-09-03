// src/components/ProductDrilldown.jsx
import { X } from "lucide-react";

export default function ProductDrilldown({ product, onClose }) {
  if (!product) return null;

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
      onClick={onClose}
    >
      <div className="card" style={{ width: 400 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>{product.name}</h3>
          <X size={18} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
          {product.revenue !== undefined && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Revenue</span><strong>₹{product.revenue.toLocaleString("en-IN")}</strong>
            </div>
          )}
          {product.units_sold !== undefined && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Units Sold</span><strong>{product.units_sold}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}