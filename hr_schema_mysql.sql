-- HR Portal Database Schema (MySQL)
-- Purpose: Store employee records and handle DSAR requests/logs

CREATE TABLE employees (
    emp_id VARCHAR(50) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    aadhaar_masked VARCHAR(20),
    department VARCHAR(50),
    salary_band VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE dsar_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    emp_id VARCHAR(50),
    request_type VARCHAR(20),
    status VARCHAR(20) DEFAULT 'PENDING',
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    FOREIGN KEY (emp_id) REFERENCES employees(emp_id)
);

CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    action TEXT NOT NULL,
    actor_id VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details JSON
);

-- Dummy Data
INSERT INTO employees (emp_id, full_name, email, phone, aadhaar_masked, department, salary_band)
VALUES ('EMP-8821', 'Arjun Praveen Varshney', 'arjun@company.com', '9769120371', '....2102', 'Engineering', 'Tier-1');
