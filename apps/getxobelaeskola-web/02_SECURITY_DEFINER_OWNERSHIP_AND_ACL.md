# 02 — SECURITY DEFINER OWNERSHIP AND ACL

**Phase:** 33M-14 (Schema-First SQL Validation & Privilege Closure — STRICT READ-ONLY)

| Function | Owner | Mode | `search_path` | `EXECUTE` Roles (`PROPOSED`) |
|---|---|---|---|---|
| `recalculate_modules_completed(uuid[])` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` (trigger-only) |
| `trg_fn_progreso_insert_modules()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
| `trg_fn_progreso_delete_modules()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
| `trg_fn_progreso_update_modules()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
| `get_leaderboard(int)` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;` |
| `prevent_profile_privilege_escalation()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
