import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { VerdictBadge } from "./VerdictBadge";

describe("VerdictBadge", () => {
  it("renders the ok verdict label and risk label", () => {
    render(<VerdictBadge verdict="ok" riskLevel="safe" />);
    expect(screen.getByText("Puedes comerlo")).toBeDefined();
    expect(screen.getByText("Seguro")).toBeDefined();
  });

  it("renders the no verdict label", () => {
    render(<VerdictBadge verdict="no" riskLevel="contains" />);
    expect(screen.getByText("No recomendado")).toBeDefined();
    expect(screen.getByText("Contiene")).toBeDefined();
  });

  it("renders the caution verdict label", () => {
    render(<VerdictBadge verdict="caution" riskLevel="trace_risk" />);
    expect(screen.getByText("Tener cuidado")).toBeDefined();
    expect(screen.getByText("Trazas posibles")).toBeDefined();
  });

  it("renders the unknown verdict label", () => {
    render(<VerdictBadge verdict="unknown" riskLevel="unknown" />);
    expect(screen.getByText("Sin información suficiente")).toBeDefined();
    expect(screen.getAllByText("Sin determinar")).toHaveLength(1);
  });
});
