# 06 — PHASE 33M-18 PROPOSED SECURITY DEFINER DESIGN

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY)

- `public.recalculate_modules_completed(uuid[])`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`.
- `public.trg_fn_progreso_insert_modules()`, `trg_fn_progreso_delete_modules()`, `trg_fn_progreso_update_modules()`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`.
- `public.get_leaderboard(integer)`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;`.
- `public.prevent_profile_privilege_escalation()`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`.
