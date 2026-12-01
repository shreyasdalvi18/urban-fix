
-- V3: starting data for departments and wards

INSERT INTO departments (code, name) VALUES
    ('ROADS',        'Roads'),
    ('WATER',        'Water Supply'),
    ('WASTE',        'Solid Waste'),
    ('ELECTRICITY',  'Electricity'),
    ('DRAINAGE',     'Drainage'),
    ('SAFETY',       'Public Safety'),
    ('ENCROACHMENT', 'Encroachment Cell');

INSERT INTO wards (name) VALUES
    ('Kothrud'), ('Shivajinagar'), ('Hadapsar'), ('Aundh'),
    ('Kharadi'), ('Warje'), ('Yerwada'), ('Katraj');
