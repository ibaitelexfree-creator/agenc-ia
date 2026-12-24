# PHASE 25 — AUTHORITATIVE SCHEMA RECONCILIATION

**Mission:** Phase 25 — Controlled PostgreSQL Baseline Construction & Schema Reconciliation

---

## 1. Repository Evidence for Core Tables

Search across `supabase/migrations/*.sql` (118 files), `supabase/schema.sql`, and `supabase/full_recreation.sql` established:

| Table | `CREATE TABLE` Location | Status |
|---|---|---|
| `public.cursos` | `20240101000000_fix_missing_cursos.sql:4`, `supabase/schema.sql:34` | **Found in Repo** |
| `public.profiles` | `supabase/schema.sql:67`, `20260326000000_photo_voting_system.sql:2` | **Found in Repo** |
| `public.inscripciones` | `supabase/schema.sql:116` | **Found in Repo** |
| `public.legal_consents` | `20240101000022_legal_consents.sql:2` | **Found in Repo** |
| `public.processed_webhook_events` | `20240101000037_robust_stripe_system.sql:5` | **Found in Repo** |
| `public.subscriptions` | `20240101000037_robust_stripe_system.sql:13` | **Found in Repo** |
| `public.stripe_audit_logs` | `20240101000050_premium_stripe_audit.sql:6` | **Found in Repo** |
| `public.session_edits` | `20240101000053_create_session_edits.sql:3` | **Found in Repo** |
| `public.reservas_alquiler` | **NONE** | **MISSING (BLOCKED)** |
| `public.servicios_alquiler` | **NONE** | **MISSING (BLOCKED)** |

---

## 2. Operator Request for DDL-Only Export

Because `public.reservas_alquiler` and `public.servicios_alquiler` have no `CREATE TABLE` in the repository, an operator-supplied DDL-only export is required:

- **Scope:** `public.reservas_alquiler`, `public.servicios_alquiler`, and any dependent functions/triggers/policies.
- **Restrictions:** `--schema-only --no-owner --no-privileges`, **zero table rows**, **zero customer data**, **zero credentials/secrets**, **exclude `vault` schema**.
- **Review:** All exported function bodies must be inspected for embedded secrets before import into `getxo-sec-test`.
