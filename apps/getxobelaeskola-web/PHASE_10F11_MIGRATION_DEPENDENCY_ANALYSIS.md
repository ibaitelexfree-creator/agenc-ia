# PHASE 10F-11 — MIGRATION DEPENDENCY ANALYSIS

- Academy, progress, evaluation, skills, rentals, forum, bitacora/GIS, and RLS remediation migrations have sequential dependencies; lexicographical ordering within duplicate timestamp groups is not guaranteed by `supabase_migrations.schema_migrations` primary key.
