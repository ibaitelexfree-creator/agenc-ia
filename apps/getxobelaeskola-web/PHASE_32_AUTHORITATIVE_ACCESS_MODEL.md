# PHASE 32 — AUTHORITATIVE ACCESS MODEL (`public.subscriptions`)

**Date:** 2026-12-22

| Operation | `anon` | `authenticated` (owner) | `authenticated` (other user) | `service_role` |
|---|---|---|---|---|
| **SELECT** | **DENY** (`42501`) | **ALLOW** (`auth.uid() = user_id`) | **DENY** (0 rows via RLS) | **ALLOW** |
| **INSERT** | **DENY** | **DENY** | **DENY** | **ALLOW** |
| **UPDATE** | **DENY** | **DENY** | **DENY** | **ALLOW** |
| **DELETE** | **DENY** | **DENY** | **DENY** | **ALLOW** |

**Required Local Baseline Fix:** `GRANT SELECT ON public.subscriptions TO authenticated;` (RLS already enforces `auth.uid() = user_id`).
