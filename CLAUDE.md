# Agent guide

Full-stack MVP playground: **Kotlin + Spring Boot REST API** and a **React + Vite SPA**.
Read this whole file before changing code. Keep it up to date when conventions change.

## Stack
- `backend-kotlin/`: Spring Boot 3.4, Kotlin, JPA/Hibernate, H2 (in-memory), Flyway, Bean Validation, springdoc-openapi
- `frontend/`: React 19, TypeScript (strict), Vite, Tailwind v4, shadcn/ui-style components, TanStack Query, openapi-fetch
- Tests: JUnit5 + MockMvc (backend), Vitest + Testing Library (frontend), Playwright (e2e)

## Commands (run from repo root)
| Command | What |
|---|---|
| `make dev` | backend on :8080 + frontend on :5173 (Vite proxies `/api` to 8080) |
| `make check` | **definition of done**: backend tests + ktlint, frontend typecheck + lint + tests |
| `make check-backend` / `make check-frontend` | one side only (faster loop) |
| `make gen-api` | regenerate `frontend/src/api/schema.d.ts` from the running backend |
| `make e2e` | Playwright smoke test of the real stack |

CI (`.github/workflows/ci.yml`) runs backend check, frontend check + build, and e2e on every PR. Keep it green.
Slash command `/add-resource <description>` (`.claude/commands/add-resource.md`) runs the full recipe below with checkpoints.

Useful URLs: Swagger UI http://localhost:8080/swagger-ui.html, H2 console http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:appdb`, user `sa`).

## Workflow rules
1. **Work in small vertical slices.** After each slice run the relevant `make check-*` and fix failures before moving on. Never leave the build red.
2. **Every backend endpoint gets MockMvc tests**: happy path, validation 400, not-found 404, plus business rules. Copy `MessageRestControllerTest.kt`.
3. **Every new UI flow gets a Vitest test** using `renderWithClient` + `mockFetch` from `src/test/utils.tsx`. Copy `MessagesPage.test.tsx`.
4. **Backend is the source of truth for types.** After changing a controller/DTO: restart backend, `make gen-api`, then fix TypeScript errors. Never hand-edit `schema.d.ts` or hand-write API types.
5. Don't add new libraries unless needed; prefer what's already here. Don't touch unrelated files.
6. Do not weaken, skip, or delete tests to make a check pass.

## Recipe: add a new resource (e.g. `Expense`)
Backend (`backend-kotlin/src/main/kotlin/brex/interview/`):
1. Migration `src/main/resources/db/migration/V{next}__create_expenses.sql`. **Never edit an existing migration**, always add a new one. Seed demo data in a separate `V{next}__seed_expenses.sql`.
2. Entity `model/Expense.kt` (plain `class`, not `data class`; `val id: UUID = UUID.randomUUID()`; timestamps as `Instant`). Enums: `@Enumerated(EnumType.STRING)` + `VARCHAR` column.
3. Repository `repository/ExpenseRepository.kt` (Spring Data derived queries).
4. DTOs `dto/ExpenseDTO.kt`: response DTO, request DTOs with `@field:` validation annotations, `fun Expense.toDTO()`.
5. Service `service/ExpenseService.kt`: business logic + `@Transactional`; throw `NotFoundException` / `ConflictException` (in `error/`), mapped to 404/409 ProblemDetail.
6. Controller `rest/ExpenseRestController.kt`: `@RequestMapping("/api/expenses", produces = [MediaType.APPLICATION_JSON_VALUE])`, `@Valid` bodies, `201` on create, `204` on delete. Thin: no logic.
7. Test `src/test/.../rest/ExpenseRestControllerTest.kt`, then `make check-backend`.

Frontend (`frontend/src/`):
1. Restart backend, `make gen-api`.
2. `features/expenses/api.ts`: query keys + `useQuery`/`useMutation` hooks via `api` + `unwrap` (copy `features/messages/api.ts`). Mutations invalidate the list key.
3. `features/expenses/ExpensesPage.tsx` + dialogs. **Always handle loading (Skeleton), error (with retry), empty, and data states; toast after mutations; disable buttons while pending.**
4. Wire into `App.tsx` (add simple tab nav in the header if there are multiple pages).
5. `ExpensesPage.test.tsx`, then `make check-frontend`.

## Conventions
- API: REST under `/api/{plural}`; JSON camelCase; errors are RFC 7807 ProblemDetail (`detail` is shown to the user).
- Money: store **integer cents** (`BIGINT amount_cents`), format with `formatCents()` in `lib/utils.ts`. Never floats.
- Time: `Instant` on backend (ISO-8601 UTC), `timeAgo()` / `toLocaleString()` on frontend.
- Pagination/limits: validate with `@Min/@Max` on `@RequestParam`.
- UI components: `src/components/ui/*` (shadcn style). Available: button, card, input, textarea, label, badge (incl. success/warning/destructive), skeleton, table, dialog, sonner (toasts). New ones: `npx shadcn@latest add <name>` (or write them in the same style). Icons: `lucide-react`.
- Imports use the `@/` alias for `src/`.
- Kotlin style is enforced by ktlint (`make check-backend` auto-formats first).
