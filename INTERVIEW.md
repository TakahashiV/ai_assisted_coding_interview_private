# Interview-day playbook (50 min of coding)

They grade: planning & scoping · AI collaboration · harness design · product taste · backend/frontend engineering · code quality & tests · communication.
**Say out loud what you're doing and why.** Narrating your decisions is part of the grade.

## Before the call (10 min)
- [ ] `git pull`, `make dev`, open http://localhost:5173 and see the messages list
- [ ] `make check` is green
- [ ] AI tool open in the repo root (it reads `CLAUDE.md`/`AGENTS.md`)
- [ ] Close Slack and email, turn notifications off

## Shortcut: `/add-resource`
In Claude Code (or Cursor), `/add-resource <feature description>` runs the whole flow (plan → backend → contract → frontend → check) and stops at checkpoints for your review. Use it when you want speed, or the step-by-step prompts below when you want finer control. Either way, **narrate and review at each checkpoint**.

## 0–5 min: Clarify and scope (don't touch the keyboard yet)
Ask: Who is the user? What's the core job to be done? What's the single most important flow?
Then say your scope out loud: "MVP = X, Y, Z. Out of scope: auth, pagination, ... I'll mention them at the end."

Prompt:
> Read CLAUDE.md. We're building <feature>. Write PLAN.md: user stories (max 4), data model (tables/columns/types, money in cents), REST endpoints (method, path, request, response, status codes, errors), UI screens and states, and a test plan. Keep it MVP-sized for ~40 minutes of work. Don't write code yet.

Review PLAN.md *with the interviewer*. Cut scope, fix the model, then continue.

## 5–20 min: Backend slice
> Implement the backend part of PLAN.md following the "add a new resource" recipe in CLAUDE.md: migration, entity, repository, DTOs with validation, service with business rules, controller, and MockMvc tests for happy path, 400, 404 and each business rule. Run `make check-backend` and fix until green.

While it runs, review the diff: the business rules in the service, the status codes, the validation. Steer with specific corrections.

## 20–38 min: Frontend slice
> Restart the backend and run `make gen-api`. Then build the UI from PLAN.md following the frontend recipe in CLAUDE.md: query hooks in features/<x>/api.ts, a page with loading/error/empty/data states, create/edit dialogs with inline validation, toasts after mutations, status badges. Add Vitest tests for the main flow. Run `make check-frontend` and fix until green.

Then click through it yourself in the browser. Note anything clunky and send fixes as small, specific prompts.

## 38–45 min: Polish and production readiness
Pick 1–2:
- Summary stats header (totals, counts by status)
- Filtering or search on the list
- Optimistic updates, or confirmation before destructive actions
- Extend `e2e/smoke.spec.ts` to cover the new flow, then `make e2e`

> Run `make check` and fix anything red.

## 45–50 min: Demo and wrap-up
- Walk through the user journey in the browser.
- Show the tests and `make check` passing.
- Say what's next for production: auth/multi-tenancy, pagination, Postgres instead of H2, audit log, idempotency keys on money movements, observability, CI.

## Steering the AI
- **Give it the checks, not just the task:** "...and run `make check-backend` until green".
- **One slice at a time.** Don't ask for everything in one prompt.
- **Read the diff before accepting it.** Call out what you see: "it put logic in the controller, move it to the service".
- **When it loops on an error:** stop it, read the error yourself, and give a specific hint.
- **If it's going badly off track:** `git stash` or `git checkout .` and re-prompt with tighter scope. Commit after each green slice (`git commit -am "expenses backend"`) so you always have a safe point.

## Fintech-flavored ideas to expect
Expense management (submit/approve/reject), card spend limits, budgets per team, reimbursements, vendor payments, transactions with categories.
Common business rules: status state machine (PENDING → APPROVED/REJECTED; you can't approve twice → 409), amount > 0, limits/budgets not exceeded, money always in integer cents.
