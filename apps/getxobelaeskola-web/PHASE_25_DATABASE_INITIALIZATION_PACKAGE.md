# PHASE 25 — DATABASE INITIALIZATION PACKAGE

**Mission:** Phase 25 — Controlled PostgreSQL Baseline Construction & Schema Reconciliation  
**Target:** `getxo-sec-test` (`127.0.0.1:54322`, database `getxo_sec_test`)  
**Authorization Status:** **NOT YET AUTHORIZED — DO NOT EXECUTE AUTOMATICALLY**

---

## 1. Classification of SQL

- **Safe to Execute (after operator authorization):** Preflight checks, `pgcrypto`, `uuid-ossp`, `anon`/`authenticated`/`service_role`, `LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER`.
- **Blocked by Missing Authoritative Schema:** `public.reservas_alquiler`, `public.servicios_alquiler` base `CREATE TABLE`.
- **Future Migration Phases (Do Not Execute in Phase 25):** Phase 16 remediation migrations, Phase 17 Notion M2M migrations, `mission08_rls_and_rpc_security.sql`.

---

## 2. Reproducible Initialization SQL (Stages 1–4)

```sql
-- STAGE 1: Preflight Verification
SELECT current_database(), version();
SELECT name, default_version, installed_version FROM pg_available_extensions WHERE name IN ('pgcrypto', 'uuid-ossp');

-- STAGE 2: Extensions & Schemas
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS extensions;

-- STAGE 3: Roles
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN NOINHERIT; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN NOINHERIT; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN NOINHERIT BYPASSRLS; END IF;
END $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;

-- STAGE 4: LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER
CREATE TABLE IF NOT EXISTS auth.users (
  id UUID PRIMARY KEY, email TEXT, encrypted_password TEXT,
  email_confirmed_at TIMESTAMPTZ, created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE OR REPLACE FUNCTION auth.jwt() RETURNS JSONB LANGUAGE sql STABLE AS $$
  SELECT COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb);
$$;
CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT NULLIF(auth.jwt() ->> 'sub', '')::uuid;
$$;
```

## 3. Rollback / Disposable Container Recreation

```powershell
docker stop getxo-sec-test
docker rm getxo-sec-test
```
