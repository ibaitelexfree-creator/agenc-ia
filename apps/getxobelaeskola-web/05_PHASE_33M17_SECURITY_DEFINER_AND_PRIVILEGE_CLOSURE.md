# 05 — PHASE 33M-17 SECURITY DEFINER AND PRIVILEGE CLOSURE

**Phase:** 33M-17 (STRICT READ-ONLY)
- **Inventory (`SQL PROPOSED`):** `recalculate_modules_completed(uuid[])`, `trg_fn_progreso_insert_modules()`, `trg_fn_progreso_delete_modules()`, `trg_fn_progreso_update_modules()`, `get_leaderboard(int)`, `prevent_profile_privilege_escalation()`.
- **Ownership & ACL:** All owned by `postgres`, `SECURITY DEFINER`, `SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`; `get_leaderboard(int)` granted to `authenticated`.
