import { useState } from "react";

import { Toaster } from "@/components/ui/sonner";
import { ExpensesPage } from "@/features/expenses/ExpensesPage";
import { MessagesPage } from "@/features/messages/MessagesPage";
import { cn } from "@/lib/utils";

const PAGES = {
  expenses: { label: "Expenses", Component: ExpensesPage },
  messages: { label: "Messages", Component: MessagesPage },
} as const;
type PageKey = keyof typeof PAGES;

export function App() {
  const [page, setPage] = useState<PageKey>("expenses");
  const { Component } = PAGES[page];

  return (
    <div className="min-h-screen">
      <header className="bg-card border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-6">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground grid size-7 place-items-center rounded-md text-sm font-bold">
              P
            </div>
            <span className="font-semibold">Playground</span>
          </div>
          <nav className="flex gap-1">
            {(Object.keys(PAGES) as PageKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setPage(key)}
                aria-current={page === key ? "page" : undefined}
                className={cn(
                  "text-muted-foreground hover:text-foreground rounded-md px-3 py-1.5 text-sm font-medium",
                  page === key && "bg-muted text-foreground",
                )}
              >
                {PAGES[key].label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <Component />
      </main>
      <Toaster />
    </div>
  );
}
