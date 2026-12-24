# PHASE 26 — AUTHORITATIVE DDL OPERATOR RUNBOOK

**Mission:** Phase 26 — Database Initialization Package Audit & Authoritative Rental Schema Acquisition  
**Authorized Supabase Project Ref:** `xbledhifomblirxurtyv`

---

## 1. Narrowly Scoped Read-Only DDL Export

The operator must run a **schema-only** export limited strictly to `public.reservas_alquiler` and `public.servicios_alquiler`:

```bash
pg_dump "$SUPABASE_READONLY_DB_URL" \
  --schema-only \
  --no-owner \
  --no-privileges \
  --table=public.reservas_alquiler \
  --table=public.servicios_alquiler \
  > rental_tables_schema_only.sql
```

## 2. Export Safety Guarantees

- **Zero table rows**, **zero customer data**, **zero reservation records**, **zero profiles**, **zero payment IDs**.
- **Zero credentials, API keys, Notion secrets, Vault contents, or connection strings.**
- **Pre-share inspection:** Inspect `rental_tables_schema_only.sql` for any embedded secrets in function definitions, comments, or defaults before sharing.
