// src/components/TopProducts.jsx
import { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { topProducts } from "../data/dashboardData";
import ProductDrilldown from "./ProductDrilldown";

const COLORS = ["#6366F1", "#14B8A6", "#F59E0B", "#EC4899", "#94A3B8"];

export default function TopProducts() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="card">
      <h3 className="card-title">Top Products</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={topProducts}
            dataKey="sales"
            nameKey="name"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={2}
            onClick={(entry) => setSelected({ name: entry.name, units_sold: entry.sales })}
            style={{ cursor: "pointer" }}
          >
            {topProducts.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value, name) => [`${value.toLocaleString()} units`, name]} />
          <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
      <ProductDrilldown product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}