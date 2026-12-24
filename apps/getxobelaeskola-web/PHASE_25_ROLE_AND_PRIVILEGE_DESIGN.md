# PHASE 25 — ROLE AND PRIVILEGE DESIGN

**Mission:** Phase 25 — Controlled PostgreSQL Baseline Construction & Schema Reconciliation

---

## 1. Minimum Required Roles

| Role | Attributes | Schema Usage | Purpose |
|---|---|---|---|
| `anon` | `NOLOGIN NOINHERIT` | `USAGE` on `public`, `auth` | Unauthenticated Supabase client role (`SET LOCAL ROLE anon`) |
| `authenticated` | `NOLOGIN NOINHERIT` | `USAGE` on `public`, `auth` | Authenticated user role (`SET LOCAL ROLE authenticated`) |
| `service_role` | `NOLOGIN NOINHERIT BYPASSRLS` | `USAGE` on `public`, `auth` | Backend/admin role bypassing RLS |

- **No `SUPERUSER`**, **no `CREATEDB`**, **no `CREATEROLE`**, **no `LOGIN`**.
- **No broad table grants**: Table-level privileges must come strictly from migrations and RLS policies.
