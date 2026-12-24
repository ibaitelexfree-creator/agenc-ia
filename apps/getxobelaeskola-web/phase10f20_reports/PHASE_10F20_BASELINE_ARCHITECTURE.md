# PHASE 10F-20 — BASELINE ARCHITECTURE
- **Fresh DEVELOP:** Initialize from a single consolidated `supabase/baseline/00000000000000_baseline.sql` (generated via `pg_dump --schema-only`) + seed data, then mark historical migrations as applied in `supabase_migrations.schema_migrations`.
- **Existing DEVELOP & Production:** Continue applying only new forward migrations; historical 118 files remain untouched.
