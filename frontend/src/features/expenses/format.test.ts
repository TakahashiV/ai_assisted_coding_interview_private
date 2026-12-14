import { describe, expect, it } from "vitest";

import { dollarsToCents } from "./format";

describe("dollarsToCents", () => {
  it.each([
    ["12", 1200],
    ["12.5", 1250],
    ["12.34", 1234],
    ["$1,234.56", 123456],
    ["0.01", 1],
  ])("parses %s", (input, cents) => {
    expect(dollarsToCents(input)).toBe(cents);
  });

  it.each(["", "abc", "1.234", "-5", "1.2.3"])("rejects %s", (input) => {
    expect(dollarsToCents(input)).toBeNull();
  });
});
