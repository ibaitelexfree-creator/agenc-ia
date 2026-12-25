# PRODUCTION SCHEMA EVIDENCE GAP

**Proyecto:** Getxo Bela Eskola (`xbledhifomblirxurtyv`)  
**Fecha:** 2026-12-24  

## 1. Qué se sabe y qué falta

- **Verificado:** `supabase_migrations.schema_migrations` tiene `63` filas (`20240101000000`–`20240101000058`, `20260217210508_remote_schema`, y 3 entradas `20260315*`).
- **Desconocido (UNKNOWN):** El esquema real de Production (`public`, `auth`, `storage`, funciones, triggers, RLS, policies, grants e índices) no se puede inferir solo desde `schema_migrations`.
- **Entradas `20260315*` (`create_mana_congelados_schema`, `missing_mana_tables`, `fix_reviews_schema`):** Sin definición local; su impacto sobre Getxo Bela Eskola es **UNKNOWN**.

## 2. Consultas `SELECT` Propuestas (No Ejecutadas — Requieren Autorización)

1. Tablas/columnas: `SELECT table_schema, table_name, column_name, data_type FROM information_schema.columns WHERE table_schema IN ('public','storage') ORDER BY 1,2,3;`
2. Constraints (PK/FK/UNIQUE): `SELECT conname, contype, conrelid::regclass FROM pg_constraint WHERE connamespace = 'public'::regnamespace;`
3. Índices: `SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname = 'public';`
4. Funciones (`SECURITY DEFINER` / `search_path`): `SELECT proname, prosecdef, proconfig FROM pg_proc WHERE pronamespace = 'public'::regnamespace;`
5. Triggers: `SELECT tgname, tgrelid::regclass FROM pg_trigger WHERE NOT tgisinternal;`
6. RLS y policies: `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';` y `SELECT tablename, policyname, cmd, qual, with_check FROM pg_policies WHERE schemaname IN ('public','storage');`
7. Extensiones: `SELECT extname, extversion FROM pg_extension;`
