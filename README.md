# AI-Assisted Coding Interview Playground

Kotlin + Spring Boot REST backend and a React + Vite frontend, set up so an AI agent can build features end to end and check its own work.

- **Agent guide / conventions:** [`CLAUDE.md`](CLAUDE.md) (also `AGENTS.md` for Cursor and other tools)
- **Interview-day plan and prompts:** [`INTERVIEW.md`](INTERVIEW.md)

## Requirements
- **JDK 17 or 21** (`java -version`). The Gradle wrapper downloads Gradle itself.
- **Node 20.19+ or 22.12+** (`node -v`)
- `make` (preinstalled on macOS/Linux)

## Quick start
```bash
make setup   # npm install, Playwright browser, Gradle build (first time only)
make dev     # backend :8080 + frontend :5173. Open http://localhost:5173
make check   # all tests, lint, and typecheck
```

Without `make`:
```bash
cd backend-kotlin && ./gradlew bootRun     # terminal 1
cd frontend && npm install && npm run dev  # terminal 2
```

## What's where
```
backend-kotlin/src/main/kotlin/brex/interview/
  model/        JPA entities
  repository/   Spring Data repositories
  service/      business logic (@Transactional)
  rest/         REST controllers (/api/...)
  dto/          request/response DTOs + validation + mappers
  error/        exceptions -> ProblemDetail JSON (404/409/400)
backend-kotlin/src/main/resources/db/migration/   Flyway SQL migrations (V1__, V2__, ...)
backend-kotlin/src/test/                           MockMvc integration tests

frontend/src/
  api/          typed REST client + generated schema.d.ts (make gen-api)
  features/     one folder per feature: api.ts (query hooks), pages, dialogs, tests
  components/ui shadcn-style components (button, dialog, table, badge, ...)
  lib/utils.ts  cn(), timeAgo(), formatCents()
  test/         test helpers (renderWithClient, mockFetch)
frontend/e2e/   Playwright smoke test
```

## Useful URLs
- App: http://localhost:5173
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs
- H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:appdb`, user `sa`, empty password)

## Troubleshooting
- **Port in use:** `lsof -ti :8080 | xargs kill` (or `:5173`).
- **Gradle error about the Java version:** install JDK 21 (for example `brew install openjdk@21`) and point `JAVA_HOME` at it.
- **Frontend shows "Couldn't load messages":** the backend isn't running on :8080.
- **TypeScript errors after a backend change:** restart the backend, then run `make gen-api`.
- **Playwright can't find a browser:** `cd frontend && npx playwright install chromium`.
