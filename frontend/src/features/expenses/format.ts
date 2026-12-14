import type { ExpenseCategory, ExpenseStatus } from "./api";

export const categoryLabel: Record<ExpenseCategory, string> = {
  TRAVEL: "Travel",
  MEALS: "Meals",
  SOFTWARE: "Software",
  OFFICE: "Office",
  OTHER: "Other",
};

export const statusBadge: Record<
  ExpenseStatus,
  { label: string; variant: "warning" | "success" | "destructive" }
> = {
  PENDING: { label: "Pending", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

/** Parse a dollar string like "12.34" into integer cents; null if invalid. */
export function dollarsToCents(input: string): number | null {
  const trimmed = input.trim().replace(/[$,]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole = "0", fraction = ""] = trimmed.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
