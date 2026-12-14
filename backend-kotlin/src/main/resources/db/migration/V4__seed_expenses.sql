INSERT INTO expenses (id, merchant, amount_cents, category, description, submitted_by, status, rejection_reason, created_at, decided_at) VALUES
    (RANDOM_UUID(), 'United Airlines', 48250, 'TRAVEL',   'SFO → JFK for customer onsite', 'Ana Souza',   'PENDING',  NULL, CURRENT_TIMESTAMP - INTERVAL '3' HOUR, NULL),
    (RANDOM_UUID(), 'Figma',           1500,  'SOFTWARE', 'Monthly seat',                  'Ben Carter',  'PENDING',  NULL, CURRENT_TIMESTAMP - INTERVAL '1' HOUR, NULL),
    (RANDOM_UUID(), 'Blue Bottle',     2375,  'MEALS',    'Coffee with candidate',          'Chloe Kim',   'APPROVED', NULL, CURRENT_TIMESTAMP - INTERVAL '2' DAY, CURRENT_TIMESTAMP - INTERVAL '1' DAY),
    (RANDOM_UUID(), 'Herman Miller',   139500,'OFFICE',   'Desk chair',                     'Diego Lopez', 'REJECTED', 'Use the office equipment program', CURRENT_TIMESTAMP - INTERVAL '3' DAY, CURRENT_TIMESTAMP - INTERVAL '2' DAY);
