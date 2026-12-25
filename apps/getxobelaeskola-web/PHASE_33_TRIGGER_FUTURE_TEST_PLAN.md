# PHASE 33 — TRIGGER FUTURE TEST PLAN (NOT EXECUTED)

**Date:** 2026-12-22

1. **Ordinary `authenticated` user:** Update own `nombre` -> **PASS**; attempt to update own `rol`, `xp`, or `total_xp` -> **DENIED** (SQLSTATE `42501`); attempt to update User B's profile -> **0 rows** (RLS).
2. **Administrator (`rol = 'admin'`):** Authorized profile updates -> **PASS**.
3. **Service role:** System-managed `xp`/`rol` updates -> **PASS**.
4. **Unauthenticated (`anon`):** Update profile -> **DENIED** (SQLSTATE `42501`).
