# One-command workflows for humans and AI agents. Run `make help`.
.PHONY: help setup dev backend frontend gen-api check check-backend check-frontend e2e

help: ## List commands
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  make %-16s %s\n", $$1, $$2}'

setup: ## Install everything (first run on a new machine)
	cd frontend && npm install
	cd frontend && npx playwright install chromium
	cd backend-kotlin && ./gradlew build -x test --console=plain

dev: ## Run backend (:8080) + frontend (:5173) together; Ctrl+C stops both
	@trap 'kill 0' EXIT; \
	(cd backend-kotlin && ./gradlew bootRun --console=plain) & \
	(cd frontend && npm run dev) & \
	wait

backend: ## Run only the backend on :8080
	cd backend-kotlin && ./gradlew bootRun --console=plain

frontend: ## Run only the frontend on :5173
	cd frontend && npm run dev

gen-api: ## Regenerate frontend TS types from the running backend's OpenAPI spec
	cd frontend && npm run gen:api

check: check-backend check-frontend ## Definition of done: all tests + lint + typecheck

check-backend: ## Backend tests + ktlint
	cd backend-kotlin && ./gradlew ktlintFormat --console=plain -q
	cd backend-kotlin && ./gradlew check --console=plain

check-frontend: ## Frontend typecheck + lint + unit tests
	cd frontend && npm run check

e2e: ## Full-stack browser smoke test (starts servers if not running)
	cd frontend && npm run e2e
