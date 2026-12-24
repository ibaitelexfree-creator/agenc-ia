# PHASE 26 — REVISED INITIALIZATION PACKAGE

**Mission:** Phase 26 — Database Initialization Package Audit & Authoritative Rental Schema Acquisition  
**Target:** `getxo-sec-test` (`127.0.0.1:54322`, `getxo_sec_test`, PostgreSQL 15.20)  
**Status:** **AUDITED — AWAITING OPERATOR AUTHORIZATION**

---

## Stage 0 — Preflight (Read-Only)
```sql
SELECT current_database(), current_user, version();
SELECT name, default_version, installed_version FROM pg_available_extensions WHERE name IN ('pgcrypto', 'uuid-ossp');
SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated', 'service_role');
SELECT nspname FROM pg_namespace WHERE nspname IN ('auth', 'extensions', 'public');
```

## Stage 1 — Extensions
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

## Stage 2 — Roles and Schemas
```sql
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS extensions;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN NOINHERIT; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN NOINHERIT; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN NOINHERIT BYPASSRLS; END IF;
END $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
```

## Stage 3 — Local Auth Compatibility (`LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER`)
```sql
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

## Stage 4 — Authoritative Application Schema
- Non-rental core tables from `supabase/schema.sql` & `supabase/migrations/`.
- `reservas_alquiler` & `servicios_alquiler` **BLOCKED** pending operator DDL export.

## Stage 5 — Verification
```sql
SELECT extname FROM pg_extension WHERE extname IN ('pgcrypto', 'uuid-ossp', 'plpgsql') ORDER BY extname;
SELECT rolname, rolsuper, rolbypassrls, rolcanlogin FROM pg_roles WHERE rolname IN ('anon', 'authenticated', 'service_role');
SELECT auth.uid(), auth.jwt();
```

## Stage 6 — Future Migration Readiness
1. Core tables -> 2. Phase 16 remediation (`20260401000000`, `20260401000001`, `20260402000000`) -> 3. Phase 17 Notion M2M (`20260403000000`) -> 4. `mission08_rls_and_rpc_security.sql`.
