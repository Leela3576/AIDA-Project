// src/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import KPICard from "../components/KPICard";
import SalesOverview from "../components/SalesOverview";
import TopProducts from "../components/TopProducts";
import AIInsights from "../components/AIInsights";
import SalesByRegion from "../components/SalesByRegion";
import SalesByCategory from "../components/SalesByCategory";
import AIRecommendations from "../components/AIRecommendations";
import AskAIDA from "../components/AskAIDA";
import RecentAlerts from "../components/RecentAlerts";

function formatINR(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/dashboard")
      .then((response) => {
        setDashboardData(response.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load dashboard data from the server.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p style={{ color: "var(--text-secondary)" }}>Loading dashboard...</p>;
  }

  if (error) {
    return <p style={{ color: "var(--negative)" }}>{error}</p>;
  }

  if (!dashboardData.has_data) {
    return (
      <div className="card">
        <h3 className="card-title">Welcome to AIDA</h3>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
          {dashboardData.message}
        </p>
      </div>
    );
  }

  const growthUp = dashboardData.growth_percent >= 0;

  const kpis = [
    {
      label: "Total Revenue",
      value: formatINR(dashboardData.revenue),
      change: `${growthUp ? "+" : ""}${dashboardData.growth_percent}%`,
      trend: growthUp ? "up" : "down",
    },
    {
      label: "Total Orders",
      value: dashboardData.orders.toLocaleString("en-IN"),
      change: `${growthUp ? "+" : ""}${dashboardData.growth_percent}%`,
      trend: growthUp ? "up" : "down",
    },
    {
      label: "Avg Order Value",
      value: formatINR(dashboardData.average_order_value),
      change: "",
      trend: "up",
    },
    {
      label: "Revenue Growth",
      value: `${dashboardData.growth_percent}%`,
      change: growthUp ? "Trending up" : "Trending down",
      trend: growthUp ? "up" : "down",
    },
  ];

  return (
    <>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Welcome back 👋</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Here's what's happening with your business today.
        </p>
      </div>

      <div className="grid-kpi">
        {kpis.map((kpi) => (
          <KPICard key={kpi.label} {...kpi} />
        ))}
      </div>

      <div className="grid-2">
        <SalesOverview />
        <TopProducts />
      </div>

      <AIInsights />

      <div className="grid-half">
        <SalesByRegion />
        <SalesByCategory />
      </div>

      <div className="grid-2">
        <AIRecommendations />
        <AskAIDA />
      </div>

      <RecentAlerts />
    </>
  );
}