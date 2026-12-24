# PHASE 30 — PROFILES SCHEMA RECONCILIATION

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

## 1. Schema Comparison

| Field | Mission 08 Expects | Actual `public.profiles` Schema | Resolution |
|---|---|---|---|
| `id` | `UUID` | `uuid NOT NULL` (FK -> `auth.users(id)`) | Match |
| `email` | `TEXT` | **Not present** (stored in `auth.users.email`) | **Option A: Test setup is incorrect** — omit `email` from `INSERT INTO public.profiles` |
| `nombre` | `TEXT` | `text` | Match |
| `rol` | `TEXT` | `text DEFAULT 'alumno'` | Match |

## 2. Decision
**Option A — Test setup is incorrect.** `public.profiles` intentionally stores PII/profile attributes without duplicating `auth.users.email`. The original `mission08_rls_and_rpc_security.sql` file will NOT be modified; a reconciled test script will be executed inside `BEGIN ... ROLLBACK` after authorization.
