import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { mockFetch, renderWithClient } from "@/test/utils";

import type { Expense } from "./api";
import { ExpensesPage } from "./ExpensesPage";

const now = new Date().toISOString();
const summary = {
  pending: { count: 1, totalCents: 48250 },
  approved: { count: 0, totalCents: 0 },
  rejected: { count: 0, totalCents: 0 },
};
const pendingExpense: Expense = {
  id: "e1",
  merchant: "United Airlines",
  amountCents: 48250,
  category: "TRAVEL",
  submittedBy: "Ana",
  status: "PENDING",
  createdAt: now,
};

function requestsTo(fetchMock: ReturnType<typeof mockFetch>, method: string, path: string) {
  return fetchMock.mock.calls
    .map(([input]) => input as Request)
    .filter((r) => r.method === method && new URL(r.url).pathname === path);
}

describe("ExpensesPage", () => {
  it("shows summary totals and pending expenses", async () => {
    mockFetch([
      { path: "/api/expenses/summary", body: summary },
      { path: "/api/expenses", body: [pendingExpense] },
    ]);

    renderWithClient(<ExpensesPage />);

    const row = (await screen.findByText("United Airlines")).closest("tr")!;
    expect(within(row).getByText("$482.50")).toBeInTheDocument();
    expect(within(row).getByText("Pending")).toBeInTheDocument();
    expect(screen.getAllByText("$482.50").length).toBeGreaterThan(1); // summary card too
  });

  it("shows an all-caught-up empty state for pending", async () => {
    mockFetch([
      { path: "/api/expenses/summary", body: summary },
      { path: "/api/expenses", body: [] },
    ]);

    renderWithClient(<ExpensesPage />);

    expect(await screen.findByText("All caught up")).toBeInTheDocument();
  });

  it("filters by status via the tabs", async () => {
    const fetchMock = mockFetch([
      { path: "/api/expenses/summary", body: summary },
      { path: "/api/expenses", body: [] },
    ]);
    const user = userEvent.setup();

    renderWithClient(<ExpensesPage />);
    await screen.findByText("All caught up");
    await user.click(screen.getByRole("tab", { name: "Approved" }));

    await waitFor(() => {
      const urls = requestsTo(fetchMock, "GET", "/api/expenses").map((r) => r.url);
      expect(urls.some((u) => u.includes("status=APPROVED"))).toBe(true);
    });
  });

  it("approves an expense", async () => {
    const fetchMock = mockFetch([
      { path: "/api/expenses/summary", body: summary },
      { path: "/api/expenses", body: [pendingExpense] },
      {
        method: "POST",
        path: "/api/expenses/e1/approve",
        body: { ...pendingExpense, status: "APPROVED" },
      },
    ]);
    const user = userEvent.setup();

    renderWithClient(<ExpensesPage />);
    await user.click(await screen.findByRole("button", { name: "Approve United Airlines" }));

    await waitFor(() =>
      expect(requestsTo(fetchMock, "POST", "/api/expenses/e1/approve")).toHaveLength(1),
    );
  });

  it("submits a new expense with the amount in cents", async () => {
    const fetchMock = mockFetch([
      { path: "/api/expenses/summary", body: summary },
      { path: "/api/expenses", body: [] },
      { method: "POST", path: "/api/expenses", status: 201, body: pendingExpense },
    ]);
    const user = userEvent.setup();

    renderWithClient(<ExpensesPage />);
    await user.click(await screen.findByRole("button", { name: /new expense/i }));

    // Validation: submitting empty shows errors and sends nothing
    await user.click(screen.getByRole("button", { name: "Submit expense" }));
    expect(screen.getByText("Merchant is required")).toBeInTheDocument();
    expect(requestsTo(fetchMock, "POST", "/api/expenses")).toHaveLength(0);

    await user.type(screen.getByLabelText("Merchant"), "Figma");
    await user.type(screen.getByLabelText("Amount (USD)"), "15.5");
    await user.selectOptions(screen.getByLabelText("Category"), "SOFTWARE");
    await user.type(screen.getByLabelText("Submitted by"), "Ben");
    await user.click(screen.getByRole("button", { name: "Submit expense" }));

    await waitFor(() => expect(requestsTo(fetchMock, "POST", "/api/expenses")).toHaveLength(1));
    const [post] = requestsTo(fetchMock, "POST", "/api/expenses");
    expect(await post!.json()).toEqual({
      merchant: "Figma",
      amountCents: 1550,
      category: "SOFTWARE",
      submittedBy: "Ben",
    });
  });
});
