import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { EXPENSE_CATEGORIES, useCreateExpense, type ExpenseCategory } from "./api";
import { categoryLabel, dollarsToCents } from "./format";

const MAX_CENTS = 10_000_000;
const empty = {
  merchant: "",
  amount: "",
  category: "TRAVEL" as ExpenseCategory,
  description: "",
  submittedBy: "",
};

export function NewExpenseDialog() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [touched, setTouched] = useState(false);
  const createExpense = useCreateExpense();

  const cents = dollarsToCents(form.amount);
  const errors = {
    merchant: form.merchant.trim() ? null : "Merchant is required",
    amount:
      cents === null
        ? "Enter an amount like 12.50"
        : cents <= 0
          ? "Amount must be greater than 0"
          : cents > MAX_CENTS
            ? "Amount must be at most $100,000"
            : null,
    submittedBy: form.submittedBy.trim() ? null : "Your name is required",
  };
  const isValid = !errors.merchant && !errors.amount && !errors.submittedBy;

  function update<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setForm(empty);
      setTouched(false);
      createExpense.reset();
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (!isValid || cents === null) return;
    createExpense.mutate(
      {
        merchant: form.merchant.trim(),
        amountCents: cents,
        category: form.category,
        description: form.description.trim() || undefined,
        submittedBy: form.submittedBy.trim(),
      },
      {
        onSuccess: () => {
          toast.success("Expense submitted for approval");
          handleOpenChange(false);
        },
      },
    );
  }

  const fieldError = (msg: string | null) =>
    touched && msg ? <p className="text-destructive text-xs">{msg}</p> : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> New expense
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>New expense</DialogTitle>
            <DialogDescription>It will be sent to finance for approval.</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 grid gap-2">
              <Label htmlFor="merchant">Merchant</Label>
              <Input
                id="merchant"
                autoFocus
                value={form.merchant}
                onChange={(e) => update("merchant", e.target.value)}
                aria-invalid={touched && !!errors.merchant}
                placeholder="e.g. United Airlines"
              />
              {fieldError(errors.merchant)}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (USD)</Label>
              <Input
                id="amount"
                inputMode="decimal"
                value={form.amount}
                onChange={(e) => update("amount", e.target.value)}
                aria-invalid={touched && !!errors.amount}
                placeholder="0.00"
              />
              {fieldError(errors.amount)}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => update("category", e.target.value as ExpenseCategory)}
                className="border-input focus-visible:ring-ring/50 h-9 rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2 grid gap-2">
              <Label htmlFor="submittedBy">Submitted by</Label>
              <Input
                id="submittedBy"
                value={form.submittedBy}
                onChange={(e) => update("submittedBy", e.target.value)}
                aria-invalid={touched && !!errors.submittedBy}
                placeholder="Your name"
              />
              {fieldError(errors.submittedBy)}
            </div>
            <div className="col-span-2 grid gap-2">
              <Label htmlFor="description">Note (optional)</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="What was this for?"
              />
            </div>
          </div>

          {createExpense.error && (
            <p role="alert" className="text-destructive text-sm">
              {createExpense.error.message}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createExpense.isPending}>
              {createExpense.isPending ? "Submitting…" : "Submit expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
