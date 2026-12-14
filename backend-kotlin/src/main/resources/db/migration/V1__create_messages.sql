CREATE TABLE messages (
    id         UUID         PRIMARY KEY,
    content    VARCHAR(500) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_messages_created_at ON messages (created_at DESC);
