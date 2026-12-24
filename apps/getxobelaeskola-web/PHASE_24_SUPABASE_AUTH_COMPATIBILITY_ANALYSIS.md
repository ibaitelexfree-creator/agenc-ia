# PHASE 24 — SUPABASE AUTH COMPATIBILITY ANALYSIS

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation

---

## 1. Current Container State

`getxo-sec-test` (PostgreSQL 15.20) currently has:
- **Schemas:** `information_schema`, `pg_catalog`, `pg_toast`, `public`
- **No `auth` schema**, no `auth.users`, no `auth.uid()`, no `auth.jwt()`.

---

## 2. Minimum Authentic Compatibility Requirements

Based on `supabase/tests/mission08_rls_and_rpc_security.sql` (lines 23–29, 58–59, 145–147, 240–242, 258–260, 274–276):

1. **`auth` schema:** Must exist and be usable by `anon`, `authenticated`, `service_role`.
2. **`auth.users` table:**
   - `mission08` inserts: `(id, email, encrypted_password, email_confirmed_at, created_at, updated_at)`.
   - Minimum columns: `id UUID PRIMARY KEY`, `email TEXT`, `encrypted_password TEXT`, `email_confirmed_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
3. **`auth.jwt()` function:**
   - Must read `current_setting('request.jwt.claims', true)::jsonb` (returning `'{}'::jsonb` if unset/empty).
4. **`auth.uid()` function:**
   - Must extract `(auth.jwt() ->> 'sub')::uuid` (returning `NULL` if `'sub'` is absent).
5. **Role switching & JWT claims:**
   - `SET LOCAL ROLE anon;` + `SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);`
   - `SET LOCAL ROLE authenticated;` + `SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"<uuid>"}', true);`

---

## 3. Local Reproducibility vs. Managed Supabase

- **Locally Reproducible:** `auth.users` minimal table, `auth.jwt()`, `auth.uid()`, `SET LOCAL ROLE`, and `request.jwt.claims` GUC behavior for RLS/RPC testing.
- **Requires Actual Supabase:** GoTrue JWT issuance/verification, `auth.identities` OAuth flows, Supabase Studio, and managed `pg_net` background worker.
