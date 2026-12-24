# URGENT SECURITY REMEDIATION — LOCAL PATCH

**Archivo parcheado:** `supabase/migrations/20261224000000_urgent_production_security_remediation.sql`  
**Tests actualizados:** `src/lib/security/urgent-production-remediation.test.ts`  
**SHA256 del SQL:** `DDD5850D121F685429D18E594A45E9AA8F44458017CEE891E9E4ED57404A92FB`

## Cambios aplicados
1. **`public.experiencias` (SEC-01):**
   - Añadido `DROP POLICY IF EXISTS "experiencias_admin_all" ON public.experiencias;`
   - Añadido `DROP POLICY IF EXISTS "Tenant Read experiencias" ON public.experiencias;`
2. **Manifiesto y validación canónica (`SEC-04`):**
   - `es_staff` marcada como `verified = false` (fail-closed explícito, sin `NULL` permisivo).
   - Validación de `pronargs`, `proargtypes`, `prorettype`, `proargnames`, `prosecdef` y detección de overloads (`fn_count <> 1`).
   - `ALTER FUNCTION ... SET search_path = pg_catalog, public, pg_temp` aplicado a la identidad exacta validada.
   - Eliminado `GRANT EXECUTE ... TO service_role` para `handle_new_user`.
3. **Tests estáticos (`src/lib/security/urgent-production-remediation.test.ts`):**
   - Añadidas aserciones para `DROP POLICY IF EXISTS` residuales en `public.experiencias`, `es_staff` fail-closed (`verified = false`), validación canónica en `pg_proc` y ausencia de `GRANT EXECUTE` sobre `handle_new_user`.
