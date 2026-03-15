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

-- Ensure all columns exist in data_requests
ALTER TABLE data_requests ADD COLUMN IF NOT EXISTS details JSONB;
ALTER TABLE data_requests ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE data_requests ADD COLUMN IF NOT EXISTS type TEXT;
ALTER TABLE data_requests ADD COLUMN IF NOT EXISTS purpose TEXT;
ALTER TABLE data_requests ADD COLUMN IF NOT EXISTS status TEXT;

-- Ensure all columns exist in compliance_logs
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS actor_id UUID REFERENCES users(id);
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS action TEXT;
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS target_org TEXT;
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS purpose TEXT;
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS ref_id TEXT;
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS details JSONB;
ALTER TABLE compliance_logs ADD COLUMN IF NOT EXISTS hash TEXT;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_data_requests_user_id ON data_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_data_requests_ref_id ON data_requests(ref_id);
CREATE INDEX IF NOT EXISTS idx_compliance_logs_created_at ON compliance_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_compliance_logs_ref_id ON compliance_logs(ref_id);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users manage own profile" ON users;
CREATE POLICY "Users manage own profile" ON users FOR ALL USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins view all profiles" ON users;
CREATE POLICY "Admins view all profiles" ON users FOR SELECT TO authenticated USING (role = 'ORG_ADMIN' OR role = 'AUDITOR' OR auth.uid() = id);

DROP POLICY IF EXISTS "Users manage own requests" ON data_requests;
CREATE POLICY "Users manage own requests" ON data_requests FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins view all requests" ON data_requests;
CREATE POLICY "Admins view all requests" ON data_requests FOR SELECT TO authenticated USING (role = 'ORG_ADMIN' OR role = 'AUDITOR');

DROP POLICY IF EXISTS "Admins update requests" ON data_requests;
CREATE POLICY "Admins update requests" ON data_requests FOR UPDATE TO authenticated USING (role = 'ORG_ADMIN');

DROP POLICY IF EXISTS "Anyone can insert logs" ON compliance_logs;
CREATE POLICY "Anyone can insert logs" ON compliance_logs FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users view logs" ON compliance_logs;
CREATE POLICY "Authenticated users view logs" ON compliance_logs FOR SELECT TO authenticated USING (true);
