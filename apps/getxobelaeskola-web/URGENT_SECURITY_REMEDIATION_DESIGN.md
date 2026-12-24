# URGENT SECURITY REMEDIATION — DESIGN

**Archivo objetivo:** `supabase/migrations/20261224000000_urgent_production_security_remediation.sql`  
**SHA256:** `DDD5850D121F685429D18E594A45E9AA8F44458017CEE891E9E4ED57404A92FB`  
**Estado:** `PARTIAL` (G6 y G8 `BLOCKED`; `es_staff` `NO VERIFICADA`)

## 1. Validación canónica de firmas (`SEC-04`)
- Se reemplaza la comparación frágil de texto basada en `pg_get_function_identity_arguments(p.oid)` por validación canónica sobre `pg_catalog.pg_proc`:
  - `pronargs`
  - `proargtypes` (resuelto a `regtype::text[]`)
  - `prorettype::regtype::text`
  - `proargnames[1:pronargs]`
  - `prosecdef = true`
- Detección de overloads: se cuenta `count(*)` en `pg_catalog.pg_proc` para `nspname = 'public'` y `proname = expected_manifest.fn_name` (incluyendo `SECURITY DEFINER` y `SECURITY INVOKER`). Si `fn_count <> 1`, falla de forma cerrada (`RAISE EXCEPTION 'Fail-closed: ...'`).
- `es_staff`: marcada con `verified = false` en el manifiesto. Al no existir fuente local fiable, la migración falla de forma cerrada (`RAISE EXCEPTION`) antes de aplicar `ALTER FUNCTION`, `REVOKE` o `GRANT`.
- `ALTER FUNCTION`, `REVOKE EXECUTE` y `GRANT EXECUTE` se aplican únicamente usando `pg_catalog.pg_get_function_identity_arguments(p.oid)` de la identidad `p.oid` ya validada.

## 2. Políticas RLS (`SEC-01`, `SEC-02`, `SEC-03`)
- `public.experiencias`: se eliminan explícitamente `"experiencias_public_read"`, `"experiencias_admin_all"` (de `20240101000059_experiencias.sql`) y `"Tenant Read experiencias"` (de `20260222000000_multi_tenancy.sql`) para evitar que políticas `PERMISSIVE` residuales se combinen con `OR` y amplíen el acceso.
- `public.indexing_log`: `ENABLE ROW LEVEL SECURITY` y `REVOKE ALL ON public.indexing_log FROM PUBLIC, anon, authenticated`.
- `public.intentos_evaluacion`: `SELECT` para propietario (`auth.uid() = alumno_id`) o staff (`admin`/`instructor`); `INSERT` y `UPDATE` solo para propietario; sin `DELETE` para `authenticated`.

## 3. `handle_new_user` y `on_auth_user_created`
- `on_auth_user_created` (`AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user()`) ya creado no requiere `EXECUTE` para `anon` ni `authenticated`.
- Se revoca `EXECUTE` de `PUBLIC, anon, authenticated` y **no** se concede `GRANT EXECUTE TO service_role` por rutina a `handle_new_user`.
