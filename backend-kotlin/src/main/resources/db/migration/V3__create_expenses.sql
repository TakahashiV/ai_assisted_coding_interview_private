CREATE TABLE expenses (
    id               UUID         PRIMARY KEY,
    merchant         VARCHAR(120) NOT NULL,
    amount_cents     BIGINT       NOT NULL CHECK (amount_cents > 0),
    category         VARCHAR(20)  NOT NULL,
    description      VARCHAR(500),
    submitted_by     VARCHAR(120) NOT NULL,
    status           VARCHAR(20)  NOT NULL,
    rejection_reason VARCHAR(500),
    created_at       TIMESTAMP WITH TIME ZONE NOT NULL,
    decided_at       TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_expenses_status_created_at ON expenses (status, created_at DESC);
