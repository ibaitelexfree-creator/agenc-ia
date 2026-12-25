# PHASE 10F-17 — SUPABASE PORT DEPENDENCIES
- `supabase/config.toml`: `api.port=54321`, `db.port=54322`, `db.shadow_port=54320`, `db.pooler.port=54329`, `studio.port=54323`, `local_smtp.port=54324`, `analytics.port=54327`.
- **Repo references to `54322`:** None in `src/` or `scripts/`. Changing `db.port` alone is sufficient for `supabase start`.
