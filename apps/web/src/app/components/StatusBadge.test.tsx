import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it("renders open status", () => {
    render(<StatusBadge status="open" />);
    expect(screen.getByText("Open")).toBeDefined();
  });

  it("renders in-progress status", () => {
    render(<StatusBadge status="in-progress" />);
    expect(screen.getByText("In Progress")).toBeDefined();
  });
});
