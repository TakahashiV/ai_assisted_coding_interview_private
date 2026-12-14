import { AlertCircle, Check, Receipt, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatCents, timeAgo } from "@/lib/utils";

import {
  useApproveExpense,
  useExpenses,
  useExpenseSummary,
  type Expense,
  type ExpenseStatus,
} from "./api";
import { categoryLabel, statusBadge } from "./format";
import { NewExpenseDialog } from "./NewExpenseDialog";
import { RejectExpenseDialog } from "./RejectExpenseDialog";

const FILTERS: { label: string; value?: ExpenseStatus }[] = [
  { label: "All" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
];

function SummaryCards() {
  const summary = useExpenseSummary();
  const items = [
    { key: "pending", label: "Awaiting approval", accent: "text-amber-600" },
    { key: "approved", label: "Approved", accent: "text-emerald-600" },
    { key: "rejected", label: "Rejected", accent: "text-red-600" },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => {
        const data = summary.data?.[item.key];
        return (
          <Card key={item.key} className="gap-1 py-4">
            <CardContent className="grid gap-1">
              <span className="text-muted-foreground text-sm">{item.label}</span>
              {summary.isPending ? (
                <Skeleton className="h-7 w-24" />
              ) : (
                <span className={cn("text-2xl font-semibold tabular-nums", item.accent)}>
                  {data ? formatCents(data.totalCents) : "—"}
                </span>
              )}
              <span className="text-muted-foreground text-xs">
                {data ? `${data.count} expense${data.count === 1 ? "" : "s"}` : " "}
              </span>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function ExpensesPage() {
  const [filter, setFilter] = useState<ExpenseStatus | undefined>("PENDING");
  const [rejecting, setRejecting] = useState<Expense | null>(null);
  const expenses = useExpenses(filter);
  const approve = useApproveExpense();

  function handleApprove(expense: Expense) {
    approve.mutate(expense.id, {
      onSuccess: () => toast.success(`Approved ${expense.merchant}`),
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div className="grid gap-6">
      <SummaryCards />

      <Card>
        <CardHeader>
          <div className="grid gap-1.5">
            <CardTitle>Expenses</CardTitle>
            <CardDescription>Review and approve employee spend.</CardDescription>
          </div>
          <NewExpenseDialog />
        </CardHeader>

        <CardContent className="grid gap-4">
          <div
            role="tablist"
            aria-label="Filter by status"
            className="bg-muted flex w-fit gap-1 rounded-lg p-1"
          >
            {FILTERS.map((f) => (
              <button
                key={f.label}
                role="tab"
                aria-selected={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "text-muted-foreground rounded-md px-3 py-1 text-sm font-medium transition-colors",
                  filter === f.value && "bg-background text-foreground shadow-xs",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {expenses.isPending ? (
            <div className="grid gap-3" aria-label="Loading expenses">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : expenses.isError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center"
            >
              <AlertCircle className="text-destructive size-6" />
              <p className="text-muted-foreground text-sm">
                Couldn&apos;t load expenses: {expenses.error.message}
              </p>
              <Button variant="outline" size="sm" onClick={() => expenses.refetch()}>
                Try again
              </Button>
            </div>
          ) : expenses.data.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-8 text-center">
              <Receipt className="text-muted-foreground size-6" />
              <p className="font-medium">
                {filter === "PENDING" ? "All caught up" : "No expenses here"}
              </p>
              <p className="text-muted-foreground text-sm">
                {filter === "PENDING"
                  ? "There's nothing waiting for approval."
                  : "Submit an expense to get started."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Merchant</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Submitted by</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-48 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.data.map((expense) => {
                  const badge = statusBadge[expense.status];
                  const busy = approve.isPending && approve.variables === expense.id;
                  return (
                    <TableRow key={expense.id}>
                      <TableCell>
                        <div className="font-medium">{expense.merchant}</div>
                        {expense.description && (
                          <div className="text-muted-foreground max-w-64 truncate text-xs">
                            {expense.description}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>{categoryLabel[expense.category]}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCents(expense.amountCents)}
                      </TableCell>
                      <TableCell>
                        <div>{expense.submittedBy}</div>
                        <div
                          className="text-muted-foreground text-xs"
                          title={new Date(expense.createdAt).toLocaleString()}
                        >
                          {timeAgo(expense.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={badge.variant} title={expense.rejectionReason ?? undefined}>
                          {badge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {expense.status === "PENDING" && (
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              aria-label={`Reject ${expense.merchant}`}
                              onClick={() => setRejecting(expense)}
                              disabled={busy}
                            >
                              <X /> Reject
                            </Button>
                            <Button
                              size="sm"
                              aria-label={`Approve ${expense.merchant}`}
                              onClick={() => handleApprove(expense)}
                              disabled={busy}
                            >
                              <Check /> Approve
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <RejectExpenseDialog expense={rejecting} onClose={() => setRejecting(null)} />
    </div>
  );
}
