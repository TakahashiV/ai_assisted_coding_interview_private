---
description: Build a full-stack resource (DB -> API -> UI -> tests) following CLAUDE.md
argument-hint: <what to build, e.g. "Expense: amount, merchant, category, status PENDING/APPROVED/REJECTED; approve/reject actions">
---

Build this feature end to end: $ARGUMENTS

Follow the "Recipe: add a new resource" and the Workflow rules in CLAUDE.md exactly. Work in these slices and stop at each checkpoint to show me a short summary before continuing:

1. **Plan** (no code): write `PLAN.md` with the data model (money in cents, enums as strings), REST endpoints (method, path, request, response, status codes including 400/404/409), business rules, UI states, and the test list. Keep it MVP-sized. **Checkpoint: wait for my OK.**
2. **Backend**: migration, entity, repository, DTOs + validation, service with business rules, thin controller, MockMvc tests (happy path, 400, 404, every business rule). Run `make check-backend` until green. **Checkpoint.**
3. **Contract**: restart the backend if it's running and run `make gen-api` (or ask me to). Fix any TypeScript errors.
4. **Frontend**: `features/<name>/api.ts` hooks, page with loading/error/empty/data states, dialogs with inline validation, toasts, status badges, disabled buttons while pending; wire into `App.tsx`. Vitest tests for the main flow. Run `make check-frontend` until green. **Checkpoint.**
5. **Finish**: run `make check`, then summarize what was built, what's tested, and what's deliberately out of scope.

Never weaken or skip tests to get green. If something is ambiguous, pick the simplest reasonable option, state the assumption, and keep going.
