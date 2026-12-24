# PHASE 12A — RISKS, GAPS AND OPERATOR DECISIONS

1. **No Isolated DEVELOP Supabase Project:** Operator must create a new DEVELOP Supabase project.
2. **Missing Base DDL:** `servicios_alquiler` and `reservas_alquiler` lack `CREATE TABLE` in `supabase/migrations/`.
3. **Live Production Catalog:** **NOT TESTED** (no direct DB connection).
4. **Phase 10F & Linux CI:** Still **BLOCKED** (`.env.develop` missing; `gh` auth + Windows TLS).
- **Status:** **PARTIAL** (no modifications made).
