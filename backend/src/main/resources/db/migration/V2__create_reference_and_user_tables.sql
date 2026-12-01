
-- V2: reference tables (departments, wards) and users

CREATE TABLE departments (
    id    SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code  VARCHAR(30) NOT NULL UNIQUE,
    name  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE wards (
    id        SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name      VARCHAR(100) NOT NULL UNIQUE,
    boundary  geometry(MultiPolygon, 4326)
);

CREATE INDEX idx_wards_boundary ON wards USING GIST (boundary);

CREATE TABLE users (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name      VARCHAR(150) NOT NULL,
    email          VARCHAR(255) UNIQUE,
    phone          VARCHAR(20) UNIQUE,
    password_hash  VARCHAR(255),
    role           VARCHAR(20) NOT NULL DEFAULT 'CITIZEN'
                   CHECK (role IN ('CITIZEN', 'WARD_OFFICER', 'ADMIN')),
    employee_id    VARCHAR(30) UNIQUE,
    ward_id        SMALLINT REFERENCES wards (id),
    department_id  SMALLINT REFERENCES departments (id),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT users_contact_required CHECK (email IS NOT NULL OR phone IS NOT NULL)
);
