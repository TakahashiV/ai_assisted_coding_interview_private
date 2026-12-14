import { describe, expect, it } from "vitest";

import { formatCents, timeAgo } from "./utils";

describe("timeAgo", () => {
  const now = new Date("2026-01-01T12:00:00Z");

  it("formats minutes", () => {
    expect(timeAgo("2026-01-01T11:55:00Z", now)).toMatch(/5 minutes ago/);
  });

  it("formats days", () => {
    expect(timeAgo("2025-12-30T12:00:00Z", now)).toMatch(/2 days ago/);
  });
});

describe("formatCents", () => {
  it("formats integer cents as dollars", () => {
    expect(formatCents(12345)).toContain("123.45");
  });
});
