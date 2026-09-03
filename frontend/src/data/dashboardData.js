// src/data/dashboardData.js

export const kpis = [
  { label: "Total Revenue", value: "$482,300", change: "+12.4%", trend: "up" },
  { label: "Total Orders", value: "8,924", change: "+6.1%", trend: "up" },
  { label: "Active Customers", value: "3,214", change: "+2.8%", trend: "up" },
  { label: "Churn Rate", value: "3.2%", change: "-0.6%", trend: "down" },
];

export const salesOverview = [
  { month: "Jan", actual: 32000, predicted: 30000 },
  { month: "Feb", actual: 41000, predicted: 38000 },
  { month: "Mar", actual: 38000, predicted: 40000 },
  { month: "Apr", actual: 45000, predicted: 43000 },
  { month: "May", actual: 52000, predicted: 49000 },
  { month: "Jun", actual: 49000, predicted: 51000 },
  { month: "Jul", actual: 61000, predicted: 57000 },
  { month: "Aug", actual: 58000, predicted: 60000 },
];

export const topProducts = [
  { name: "Wireless Earbuds Pro", sales: 1240, revenue: "$62,000" },
  { name: "Smart Fitness Band", sales: 980, revenue: "$41,300" },
  { name: "USB-C Fast Charger", sales: 870, revenue: "$17,400" },
  { name: "Bluetooth Speaker Mini", sales: 760, revenue: "$30,200" },
  { name: "Laptop Sleeve 15\"", sales: 640, revenue: "$12,800" },
];

export const aiInsights = [
  { id: 1, text: "Revenue growth is accelerating in the Electronics category, up 18% month-over-month." },
  { id: 2, text: "Customer churn dropped after the loyalty program launch — retention improved 4.2%." },
  { id: 3, text: "Weekend order volume is 27% higher than weekdays; consider weekend-only promotions." },
];

export const salesByRegion = [
  { region: "North", sales: 145000 },
  { region: "South", sales: 98000 },
  { region: "East", sales: 121000 },
  { region: "West", sales: 118000 },
];

export const salesByCategory = [
  { category: "Electronics", value: 42 },
  { category: "Accessories", value: 26 },
  { category: "Home", value: 18 },
  { category: "Other", value: 14 },
];

export const aiRecommendations = [
  { id: 1, title: "Restock Wireless Earbuds Pro", detail: "Projected to sell out within 9 days at current velocity." },
  { id: 2, title: "Run a bundle promo", detail: "Pairing chargers with earbuds could lift average order value by ~15%." },
  { id: 3, title: "Target East region", detail: "Conversion rate is 22% above average but ad spend is lowest here." },
];

export const recentAlerts = [
  { id: 1, type: "warning", message: "Inventory for Smart Fitness Band below threshold (12 units left)." },
  { id: 2, type: "info", message: "New sales record set on Aug 21 — $9,200 in a single day." },
  { id: 3, type: "error", message: "Payment gateway latency spiked briefly at 14:02 UTC." },
];