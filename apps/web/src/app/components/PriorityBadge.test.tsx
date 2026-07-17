import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PriorityBadge } from "./PriorityBadge";

describe("PriorityBadge", () => {
  it("renders low priority", () => {
    render(<PriorityBadge priority="low" />);
    expect(screen.getByText("Low")).toBeDefined();
  });

  it("renders critical priority", () => {
    render(<PriorityBadge priority="critical" />);
    expect(screen.getByText("Critical")).toBeDefined();
  });
});
