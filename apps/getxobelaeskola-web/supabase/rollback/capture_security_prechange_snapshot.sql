-- ============================================================================
-- PRE-CHANGE SECURITY SNAPSHOT CAPTURE (READ-ONLY)
-- Run against xbledhifomblirxurtyv BEFORE applying 20261224000000_urgent_production_security_remediation.sql
-- No secrets or business data are queried.
-- ============================================================================

-- 1. Table RLS & FORCE RLS state
SELECT n.nspname, c.relname, c.relrowsecurity, c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('experiencias', 'indexing_log', 'intentos_evaluacion')
ORDER BY c.relname;

-- 2. Table ACLs (including PUBLIC)
SELECT table_schema, table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('experiencias', 'indexing_log', 'intentos_evaluacion')
ORDER BY table_name, grantee, privilege_type;

-- 2b. Sequence ACLs & ownership
SELECT n.nspname AS schema_name, c.relname AS sequence_name,
       pg_get_userbyid(c.relowner) AS owner, c.relacl::text AS relacl
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'S'
ORDER BY c.relname;

-- 3. Existing RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('experiencias', 'indexing_log', 'intentos_evaluacion')
ORDER BY tablename, policyname;

-- 4. SECURITY DEFINER function configs & ACLs
SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args,
       p.prosecdef, pg_get_userbyid(p.proowner) AS owner, p.proconfig, p.proacl::text
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN (
    'add_xp', 'completar_desafio_diario', 'es_staff', 'evaluar_habilidades',
    'handle_new_user', 'merge_respuestas_autosave', 'registrar_actividad_alumno',
    'verificar_desbloqueos_dependencias'
  )
ORDER BY p.proname;
