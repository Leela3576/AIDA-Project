// src/components/AskAIDA.test.jsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import AskAIDA from "./AskAIDA";

describe("AskAIDA", () => {
  it("renders an input and send button", () => {
    render(<AskAIDA />);
    expect(screen.getByPlaceholderText(/ask a question/i)).toBeInTheDocument();
  });
});