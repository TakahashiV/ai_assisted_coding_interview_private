import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap, type Schemas } from "@/api/client";

export type Expense = Schemas["ExpenseDTO"];
export type ExpenseStatus = Expense["status"];
export type ExpenseCategory = Expense["category"];
export type CreateExpense = Schemas["CreateExpenseRequest"];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "TRAVEL",
  "MEALS",
  "SOFTWARE",
  "OFFICE",
  "OTHER",
];

export const expenseKeys = {
  all: ["expenses"] as const,
  list: (status?: ExpenseStatus) => [...expenseKeys.all, "list", status ?? "ALL"] as const,
  summary: () => [...expenseKeys.all, "summary"] as const,
};

export function useExpenses(status?: ExpenseStatus) {
  return useQuery({
    queryKey: expenseKeys.list(status),
    queryFn: async () =>
      unwrap(await api.GET("/api/expenses", { params: { query: status ? { status } : {} } })),
  });
}

export function useExpenseSummary() {
  return useQuery({
    queryKey: expenseKeys.summary(),
    queryFn: async () => unwrap(await api.GET("/api/expenses/summary")),
  });
}

/** Every mutation refreshes both the lists and the summary. */
function useInvalidateExpenses() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: expenseKeys.all });
}

export function useCreateExpense() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: async (body: CreateExpense) => unwrap(await api.POST("/api/expenses", { body })),
    onSuccess: invalidate,
  });
}

export function useApproveExpense() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST("/api/expenses/{id}/approve", { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

export function useRejectExpense() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) =>
      unwrap(
        await api.POST("/api/expenses/{id}/reject", {
          params: { path: { id } },
          body: { reason },
        }),
      ),
    onSuccess: invalidate,
  });
}
