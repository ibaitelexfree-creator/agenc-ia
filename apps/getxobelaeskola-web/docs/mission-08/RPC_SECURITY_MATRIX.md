# RPC Security Matrix — Mission 08

| Function | Previous State | Risk | Remediation |
| :--- | :--- | :--- | :--- |
| `public.add_xp(UUID, INT)` | `SECURITY DEFINER`, no `search_path`, executable by `PUBLIC` | **CRITICAL** | `REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role; SET search_path = public, pg_temp;` |
| `public.confirm_course_enrollment` | `SECURITY DEFINER`, no `search_path`, executable by `PUBLIC` | **CRITICAL** | Restricted to `service_role`, added `SET search_path = public, pg_temp` |
| `public.confirm_rental_booking` | `SECURITY DEFINER`, no `search_path`, executable by `PUBLIC` | **CRITICAL** | Restricted to `service_role`, added `SET search_path = public, pg_temp` |
| `public.registrar_curso_gratuito(UUID)` | `SECURITY DEFINER`, no price check (`precio = 0`), TOCTOU risk | **HIGH** | Verifies `COALESCE(precio, 0) <= 0`, locks `profiles` `FOR UPDATE`, `SET search_path = public, pg_temp`, `REVOKE FROM PUBLIC, anon` |
| `get_tenant_id`, `get_my_role`, `get_current_user_tenant_id`, `handle_new_user`, `es_staff`, `recalcular_progreso_alumno`, `get_leaderboard` | Missing `pg_temp` or missing `search_path` | **MEDIUM** | `SET search_path = public, pg_temp` |
