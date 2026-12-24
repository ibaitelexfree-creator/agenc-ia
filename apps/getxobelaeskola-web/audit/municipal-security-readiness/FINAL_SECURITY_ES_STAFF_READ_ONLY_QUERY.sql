-- Read-only query to verify public.es_staff signature in Production (DO NOT RUN WITHOUT AUTHORIZATION)
SELECT
  n.nspname,
  p.proname,
  count(*) OVER () AS overload_count,
  p.oid,
  pg_catalog.pg_get_function_identity_arguments(p.oid) AS identity_arguments,
  p.pronargs,
  p.proargnames,
  p.proargtypes::text AS argument_type_oids,
  p.prorettype::regtype::text AS return_type,
  p.prosecdef,
  p.proowner::regrole::text AS owner,
  p.proconfig,
  p.proacl::text AS acl
FROM pg_catalog.pg_proc p
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'es_staff';
