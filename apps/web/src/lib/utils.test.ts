import { describe, it, expect } from "vitest";
import { formatDate, formatDateTime } from "./utils";

describe("formatDate", () => {
  it("formats a Date object", () => {
    const d = new Date("2025-03-01T09:14:00");
    expect(formatDate(d)).toBe("Mar 1, 2025");
  });

  it("formats an ISO string", () => {
    expect(formatDate("2025-03-01T09:14:00")).toBe("Mar 1, 2025");
  });
});

describe("formatDateTime", () => {
  it("formats with time", () => {
    const d = new Date("2025-03-01T09:14:00");
    const result = formatDateTime(d);
    expect(result).toContain("Mar 1");
    expect(result).toContain("9:14");
  });
});
