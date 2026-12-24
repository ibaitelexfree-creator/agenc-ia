# 04 — SECURITY DEFINER FUNCTION INVENTORY

**Phase:** 33M-15 (Evidence-Based SQL Design Closure — STRICT READ-ONLY)

| Function | Owner | Mode | `search_path` | `EXECUTE` ACL (`PROPOSED`) |
|---|---|---|---|---|
| `recalculate_modules_completed(uuid[])` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
| `trg_fn_progreso_insert_modules()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
| `trg_fn_progreso_delete_modules()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
| `trg_fn_progreso_update_modules()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
| `get_leaderboard(int)` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `GRANT EXECUTE TO authenticated` |
| `prevent_profile_privilege_escalation()` | `postgres` | `SECURITY DEFINER` | `public, pg_temp` | `REVOKE ALL FROM PUBLIC` |
