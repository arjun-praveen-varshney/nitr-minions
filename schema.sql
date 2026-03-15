-- Create ENUM for roles if it doesn't exist
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('CITIZEN', 'ORG_ADMIN', 'AUDITOR');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Update or Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email VARCHAR(255) UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'CITIZEN',
    full_name TEXT,
    phone TEXT,
    aadhaar TEXT,
    unique_id TEXT,
    organization_name TEXT,
    profile_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure columns exist in users (for existing tables)
ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS aadhaar TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS unique_id TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN DEFAULT FALSE;

-- Create data_requests table
CREATE TABLE IF NOT EXISTS data_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ref_id VARCHAR(50) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    org_id VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    purpose TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

-- Ensure details column exists in data_requests
ALTER TABLE data_requests ADD COLUMN IF NOT EXISTS details JSONB;

-- Create compliance_logs table
CREATE TABLE IF NOT EXISTS compliance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES users(id),
    action VARCHAR(255) NOT NULL,
    target_org VARCHAR(255),
    purpose TEXT,
    ref_id VARCHAR(50),
    details JSONB,
    hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure details column exists in compliance_logs
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS details JSONB;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_data_requests_user_id ON data_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_data_requests_ref_id ON data_requests(ref_id);
CREATE INDEX IF NOT EXISTS idx_compliance_logs_created_at ON compliance_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_compliance_logs_ref_id ON compliance_logs(ref_id);
