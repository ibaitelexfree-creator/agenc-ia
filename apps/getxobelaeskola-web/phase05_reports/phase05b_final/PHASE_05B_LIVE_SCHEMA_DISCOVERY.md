# PHASE 05B - LIVE SCHEMA DISCOVERY
Timestamp: 2026-12-20 21:50 +07 (audit run 2026-12-20T14:44:36Z)
Mode: READ-ONLY (BEGIN READ ONLY transaction, SELECT only). No secrets included.
Evidence file: phase05_reports/phase05b-oneshot-result.json (copy of /tmp/phase05b-oneshot-result.json, 8981 B, root 600)

## Executive summary
Neither public.api_cache nor public.weather_history exists in ANY schema of the live database.

## Evidence
- Schemas: auth, extensions, graphql, graphql_public, net, public, realtime, storage, supabase_functions, supabase_migrations, vault.
- pg_class search for relname IN ('api_cache','weather_history') across all schemas: 0 rows (targets = []).
- columns, constraints, indexes, privileges, policies for those names: all empty (nothing to describe).
- Application tables in public (56): actividades, audit_logs, blog_posts, bonos_usuario, branch_prices, branches, categorias, certificados, cursos, desafios_diarios, ediciones_curso, embarcaciones, evaluaciones, experiencias, financial_edits, habilidades, habilidades_alumno, horas_navegacion, indexing_log, inscripciones, instructores, intentos_desafios, intentos_evaluacion, legal_consents, logros, logros_alumno, mantenimiento_logs, marketing_campaigns, marketing_history, modulos, movimientos_bono, newsletter_subscriptions, newsletters, niveles_formacion, order_items, orders, post_translations, posts, preguntas, processed_weather_alerts, product_translations, products, profiles, progreso_alumno, reservas_alquiler, reviews, servicios_alquiler, sesion_asistentes, sesiones, stripe_events_log, tenants, tipos_bono, unidades_didacticas, user_weekly_challenge_progress, weather_logs, weekly_challenge_templates, weekly_challenges.
- Weather-related tables that DO exist: public.weather_logs, public.processed_weather_alerts. Their columns were not inspected in this run; they must NOT be assumed to be renamed versions of the target tables.
- Row counts and cache keys: not applicable (no tables). The script's count/key/duplicate probes were correctly skipped.

## Queries
schemas (information_schema.schemata), appTables (information_schema.tables excl. system schemas), targets (pg_class JOIN pg_namespace), columns, constraints (pg_constraint), indexes (pg_indexes).

## Results
api_cache exists: FAIL (absent). weather_history exists: FAIL (absent). Matches repository migration state: FAIL.
