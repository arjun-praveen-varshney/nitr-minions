-- HR Portal Database Schema (Postgres)
-- Purpose: Store employee records and handle DSAR requests/logs

CREATE TABLE employees (
    emp_id VARCHAR(50) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    aadhaar_masked VARCHAR(20), -- Store last 4 only
    department VARCHAR(50),
    salary_band VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE dsar_requests (
    id SERIAL PRIMARY KEY,
    emp_id VARCHAR(50) REFERENCES employees(emp_id),
    request_type VARCHAR(20), -- ACCESS, ERASURE, RECTIFY
    status VARCHAR(20) DEFAULT 'PENDING',
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    action TEXT NOT NULL, -- 'LOGIN', 'VIEW_PII', 'REQUEST_DSAR', etc
    actor_id VARCHAR(50),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    details JSONB
);

-- Dummy Data for HR Matching
INSERT INTO employees (emp_id, full_name, email, phone, aadhaar_masked, department, salary_band)
VALUES ('EMP-8821', 'Arjun Praveen Varshney', 'arjun@company.com', '9769120371', '....2102', 'Engineering', 'Tier-1');
