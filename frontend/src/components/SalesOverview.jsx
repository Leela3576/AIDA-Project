// src/components/SalesOverview.jsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { salesOverview } from "../data/dashboardData";

export default function SalesOverview() {
  return (
    <div className="card">
      <h3 className="card-title">Sales Overview</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={salesOverview}>
          <CartesianGrid stroke="var(--border-color)" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--text-secondary)" />
          <YAxis tick={{ fontSize: 12 }} stroke="var(--text-secondary)" />
          <Tooltip
            contentStyle={{ borderRadius: 8, border: "1px solid var(--border-color)", fontSize: 13 }}
            formatter={(value) => `$${value.toLocaleString()}`}
          />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Line
            type="monotone"
            dataKey="actual"
            name="Actual Sales"
            stroke="var(--accent)"
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            name="Predicted Sales"
            stroke="var(--positive)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}