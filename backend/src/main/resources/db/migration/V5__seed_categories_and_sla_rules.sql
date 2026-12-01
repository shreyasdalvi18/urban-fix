-- V5: Seed complaint categories and SLA rules

-- 1. Insert complaint categories
INSERT INTO categories (code, name, description) VALUES
('ROADS', 'Roads', 'Potholes, damaged roads and road maintenance'),
('WATER', 'Water Supply', 'Water shortages, leakage and supply issues'),
('WASTE', 'Solid Waste', 'Garbage collection and waste management'),
('ELECTRICITY', 'Electricity', 'Streetlights and electrical infrastructure'),
('DRAINAGE', 'Drainage', 'Blocked drains and waterlogging'),
('SAFETY', 'Public Safety', 'Public infrastructure and safety concerns'),
('ENCROACHMENT', 'Encroachment Cell', 'Illegal encroachments on public property');

-- 2. Insert SLA rules for every category and severity
INSERT INTO sla_rules (
    category_id,
    severity,
    response_time_minutes,
    resolution_time_minutes
)
SELECT
    c.id,
    s.severity,
    s.response_minutes,
    s.resolution_minutes
FROM categories c
CROSS JOIN (
    VALUES
        ('LOW',      1440, 10080),
        ('MEDIUM',    480,  4320),
        ('HIGH',      120,  1440),
        ('CRITICAL',   30,   240)
) AS s(severity, response_minutes, resolution_minutes);

