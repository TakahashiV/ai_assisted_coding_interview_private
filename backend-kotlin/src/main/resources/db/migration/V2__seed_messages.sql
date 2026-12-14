INSERT INTO messages (id, content, created_at) VALUES
    (RANDOM_UUID(), 'Welcome to the playground 👋', CURRENT_TIMESTAMP - INTERVAL '2' MINUTE),
    (RANDOM_UUID(), 'Hello World', CURRENT_TIMESTAMP);
