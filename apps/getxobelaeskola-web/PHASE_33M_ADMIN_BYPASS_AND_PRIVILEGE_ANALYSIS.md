# PHASE 33M — ADMIN BYPASS AND PRIVILEGE ANALYSIS

**Date:** 2026-12-22

- **Decision:** **ACCEPTABLE** (with `trg_prevent_profile_privilege_escalation` active).
- `auth.uid()` is read from JWT `sub`; `profiles.rol = 'admin'` is checked inside `SECURITY DEFINER` (`postgres` owner, bypasses RLS).
- Non-admin users cannot modify `rol`, `xp`, or `total_xp` (SQLSTATE `42501`).
- `service_role` / `postgres` bypasses are intentional for backend/webhook operations.
