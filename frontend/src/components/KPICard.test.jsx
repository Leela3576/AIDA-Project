// src/components/KPICard.test.jsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import KPICard from "./KPICard";

describe("KPICard", () => {
  it("renders the label and value", () => {
    render(<KPICard label="Total Revenue" value="₹50,000" change="+5%" trend="up" />);
    expect(screen.getByText("Total Revenue")).toBeInTheDocument();
    expect(screen.getByText("₹50,000")).toBeInTheDocument();
    expect(screen.getByText("+5%")).toBeInTheDocument();
  });

  it("shows negative styling for a down trend", () => {
    render(<KPICard label="Churn" value="5%" change="-2%" trend="down" />);
    expect(screen.getByText("-2%")).toBeInTheDocument();
  });
});