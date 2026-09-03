// src/components/SalesByCategory.jsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from "recharts";
import { salesByCategory } from "../data/dashboardData";

const COLORS = ["#6366F1", "#14B8A6", "#F59E0B", "#94A3B8"];

export default function SalesByCategory() {
  return (
    <div className="card">
      <h3 className="card-title">Sales by Category</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={salesByCategory} layout="vertical" margin={{ left: 10 }}>
          <CartesianGrid stroke="var(--border-color)" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12 }} stroke="var(--text-secondary)" />
          <YAxis type="category" dataKey="category" tick={{ fontSize: 12 }} stroke="var(--text-secondary)" width={90} />
          <Tooltip
            contentStyle={{ borderRadius: 8, border: "1px solid var(--border-color)", fontSize: 13 }}
            formatter={(value) => `${value}%`}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]}>
            {salesByCategory.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}