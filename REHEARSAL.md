# Rehearsal: Expense approvals (reference build, not for merge)

This is a dry run of the interview flow, built by following only `CLAUDE.md` and `INTERVIEW.md`, to check that the harness works for a realistic feature with business rules.
**Use it as a reference for what "done" looks like. Start the real interview from `main`.**

![Expenses page](rehearsal-screenshot.png)

## What got built
- **Backend:** `V3`/`V4` migrations, `Expense` entity with `ExpenseCategory`/`ExpenseStatus` enums, a service with the approval state machine (only PENDING can be decided; otherwise 409), `GET /api/expenses?status=`, `GET /{id}`, `POST`, `POST /{id}/approve`, `POST /{id}/reject`, and `GET /summary` (count and total cents per status).
- **Frontend:** summary cards, status filter tabs (default: Pending), table with badges and Approve/Reject actions, a "New expense" dialog with inline validation (dollars in the UI, cents to the API), a reject dialog with a reason, toasts, and loading/error/empty states. Expenses/Messages nav in the header.
- **Tests:** 9 new backend MockMvc tests, 15 new frontend tests, 1 new Playwright flow (submit → approve → appears under Approved).

## How long it took, and how to translate that to the interview
An agent with no human in the loop did it in **about 4 minutes**: about 2 for the backend (all tests green on the first run) and about 2 for the frontend. In the interview, expect about **25–35 minutes** for the same scope. Your agent will be slower, and you'll spend time reviewing, steering and talking. That leaves 10–15 minutes for scoping and the demo, so **this is about the right MVP size for 50 minutes**. Don't scope bigger than this.

## What the rehearsal found (fixed in the harness)
1. **`make check-backend` could fail spuriously.** `ktlintFormat` and `check` ran in one Gradle call, and Gradle could lint before formatting. They're now two separate steps.
2. **Vite config warning** about `__dirname`: switched to `import.meta.dirname`.

## Patterns worth copying in the interview
- **State machine in the service:** a private `decide()` helper that checks `status == PENDING` or throws `ConflictException` (409). The rule lives in one place and is easy to explain.
- **Summary via one GROUP BY query** with an interface projection, with missing statuses filled in as zero. This avoids loading every row.
- **Money:** `amountCents: Long` with `@Min(1) @Max(...)`; the UI parses dollars with `dollarsToCents()` (unit-tested) and displays with `formatCents()`.
- **Enums** come through the OpenAPI types as TypeScript unions, so `Record<ExpenseStatus, ...>` maps for labels and badges are fully type-checked.
- **Invalidate the whole `["expenses"]` key** after any mutation, so the lists and the summary refresh together.
- **Default the list to "Pending"**, with an "All caught up" empty state. This is the kind of small product-taste detail interviewers notice.

## Things to say out loud (talking points)
- "Decisions are final, so a second approve returns 409; that's tested."
- "Money is integer cents end to end; floats would cause rounding bugs."
- "The frontend types are generated from the backend's OpenAPI spec, so contract drift fails the build."
- "Out of scope for the MVP: auth/roles (anyone can approve), receipts, editing, pagination, audit log. Those are next."
