# PHASE 25 — LOCAL AUTH COMPATIBILITY DESIGN

**Mission:** Phase 25 — Controlled PostgreSQL Baseline Construction & Schema Reconciliation  
**Label:** `LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER`

---

## 1. Scope & Limitations

`LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER` provides the minimum SQL primitives required by `mission08_rls_and_rpc_security.sql` and RLS policies:
- `auth` schema
- `auth.users` (`id UUID PRIMARY KEY, email TEXT, encrypted_password TEXT, email_confirmed_at TIMESTAMPTZ, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ`)
- `auth.jwt()` reading `current_setting('request.jwt.claims', true)::jsonb`
- `auth.uid()` returning `(auth.jwt() ->> 'sub')::uuid`

## 2. Untested Without Actual Supabase Infrastructure

- GoTrue JWT issuance, signature verification, and token refresh
- `auth.identities` and OAuth provider flows
- Supabase Realtime, Storage, and managed `pg_net` background worker
