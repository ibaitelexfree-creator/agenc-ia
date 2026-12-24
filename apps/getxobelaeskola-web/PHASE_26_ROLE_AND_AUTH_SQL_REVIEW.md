# PHASE 26 — ROLE AND AUTH SQL REVIEW

**Mission:** Phase 26 — Database Initialization Package Audit & Authoritative Rental Schema Acquisition  
**Label:** `LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER`

---

## 1. Role Security Review

| Role | `LOGIN` | `SUPERUSER` | `CREATEDB` | `CREATEROLE` | `REPLICATION` | `INHERIT` | `BYPASSRLS` |
|---|---|---|---|---|---|---|---|
| `anon` | No | No | No | No | No | No | No |
| `authenticated` | No | No | No | No | No | No | No |
| `service_role` | No | No | No | No | No | No | **Yes** |

- All three roles accurately reproduce Supabase's `SET LOCAL ROLE` security semantics without weakening isolation.
- No broad table privileges are granted.

---

## 2. Auth Compatibility Review (`LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER`)

- **`auth.jwt()`:** Returns `JSONB`. Handles `NULL` or empty `request.jwt.claims` via `COALESCE(NULLIF(..., ''), '{}'::jsonb)`.
- **`auth.uid()`:** Returns `UUID`. Returns `NULL` when `sub` is absent or empty.
- **Transaction-local isolation:** `SET LOCAL ROLE` and `set_config('request.jwt.claims', ..., true)` are transaction-local and automatically reset on `ROLLBACK`/`COMMIT`, preventing claim leakage between test cases.
- **Limitation:** This is strictly `LOCAL_SUPABASE_AUTH_COMPATIBILITY_LAYER`—it does not implement GoTrue JWT signing, `auth.identities`, or OAuth flows.
