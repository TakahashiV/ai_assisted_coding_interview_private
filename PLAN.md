# PLAN: Expense approvals (MVP)

## Users & journey
- **Employee** submits an expense (merchant, amount, category, note).
- **Finance admin** sees pending expenses first, approves or rejects (with an optional reason), and sees totals by status.

## Data model: `expenses`
| column | type | notes |
|---|---|---|
| id | UUID PK | |
| merchant | VARCHAR(120) NOT NULL | |
| amount_cents | BIGINT NOT NULL | > 0, ≤ $100,000 |
| category | VARCHAR(20) NOT NULL | TRAVEL, MEALS, SOFTWARE, OFFICE, OTHER |
| description | VARCHAR(500) NULL | |
| submitted_by | VARCHAR(120) NOT NULL | free text (no auth in MVP) |
| status | VARCHAR(20) NOT NULL | PENDING → APPROVED or REJECTED |
| rejection_reason | VARCHAR(500) NULL | |
| created_at | TIMESTAMP WITH TIME ZONE | |
| decided_at | TIMESTAMP WITH TIME ZONE NULL | |

## Endpoints
| method | path | body | success | errors |
|---|---|---|---|---|
| GET | /api/expenses?status= | | 200 list (newest first) | 400 bad status |
| GET | /api/expenses/{id} | | 200 | 404 |
| POST | /api/expenses | merchant, amountCents, category, description?, submittedBy | 201 | 400 |
| POST | /api/expenses/{id}/approve | | 200 | 404, 409 if not PENDING |
| POST | /api/expenses/{id}/reject | reason? | 200 | 404, 409 if not PENDING |
| GET | /api/expenses/summary | | 200 count + total per status | |

## Business rules
- New expenses are PENDING.
- Only PENDING expenses can be approved or rejected (409 otherwise). Decisions are final.
- Amount must be > 0 and ≤ 10,000,000 cents.

## UI
- Summary cards: Pending / Approved / Rejected (count + total).
- Status filter tabs (All / Pending / Approved / Rejected).
- Table: merchant, category, amount, submitted by, when, status badge, Approve/Reject actions on pending rows.
- "New expense" dialog with inline validation (amount entered in dollars, sent as cents).
- Reject dialog with optional reason. Toasts after every action.
- Loading, error (retry) and empty states.

## Out of scope
Auth/roles, receipts upload, editing, pagination, multi-currency, audit log.

## Tests
- Backend: create (201/400), list + filter, get 404, approve/reject happy path, 409 on double decision, summary math.
- Frontend: renders list, empty state, create flow posts cents, approve calls endpoint.
