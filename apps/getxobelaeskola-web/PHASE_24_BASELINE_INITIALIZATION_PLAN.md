# PHASE 24 — BASELINE INITIALIZATION PLAN

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation  
**Status:** DRAFT FOR OPERATOR REVIEW — **DO NOT EXECUTE WITHOUT AUTHORIZATION**

---

## 1. Exact Execution Order

1. **Stage 1:** Create Extensions (`pgcrypto`, `uuid-ossp`) and `extensions` / `auth` / `net` schemas.
2. **Stage 2:** Create Supabase-compatible Roles (`anon`, `authenticated`, `service_role`).
3. **Stage 3:** Create `auth.users`, `auth.jwt()`, `auth.uid()` compatibility layer.
4. **Stage 4 (Optional/Stub):** Create `net.http_post(...)` stub ONLY if testing `20260403000001_notion_m2m_trigger_candidate.sql` payload construction.
5. **Stage 5:** Verify baseline before running any migrations.

---

## 2. Exact SQL Statements (Review Only — Not Executed)

```sql
-- STAGE 1: Extensions & Schemas
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS extensions;

-- STAGE 2: Roles (Non-superuser)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    CREATE ROLE service_role NOLOGIN NOINHERIT BYPASSRLS;
  END IF;
END $$;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;

-- STAGE 3: Auth Compatibility
CREATE TABLE IF NOT EXISTS auth.users (
  id UUID PRIMARY KEY,
  email TEXT,
  encrypted_password TEXT,
  email_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE OR REPLACE FUNCTION auth.jwt()
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claims', true), '')::jsonb,
    '{}'::jsonb
  );
$$;

CREATE OR REPLACE FUNCTION auth.uid()
RETURNS UUID
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(auth.jwt() ->> 'sub', '')::uuid;
$$;
```

---

## 3. Verification Queries

```sql
SELECT extname FROM pg_extension ORDER BY extname;
SELECT rolname, rolbypassrls, rolsuper FROM pg_roles WHERE rolname IN ('anon', 'authenticated', 'service_role');
SELECT nspname FROM pg_namespace WHERE nspname IN ('auth', 'extensions', 'public');
```

---

## 4. Rollback / Container Recreation

If baseline initialization needs to be reset:
```powershell
docker stop getxo-sec-test
docker rm getxo-sec-test
# Re-provision clean postgres:15 container per Phase 23 Runbook
```
