# PHASE 10F-22: SCHEMA COMPLETENESS REQUIREMENTS

**Scope:** Non-public prerequisites, extensions, roles, grants, and external integrations required for a reproducible local Supabase environment.  
**Decision:** `public` dump alone is **NOT** sufficient; it requires Supabase's managed stack (`supabase start`) plus explicit handling of the dependencies below.

## 1. Required Components
- **Supabase-Managed Schemas:** `auth` (provides `auth.users`, `auth.uid()`, `auth.role()`), `storage`, `realtime`, `extensions`, `supabase_functions` (provides `supabase_functions.http_request`), `supabase_migrations`. All are provisioned automatically by `supabase start`.
- **Required Extensions:** `uuid-ossp` (installed in `extensions` schema for `extensions.uuid_generate_v4()`).
- **Roles:** `anon`, `authenticated`, `service_role`, `postgres`, `supabase_admin` (provisioned by `supabase start`).
- **Grants & Ownership:** Absent from `canonical_schema.sql` (`--no-owner --no-privileges`). Default Supabase `ALTER DEFAULT PRIVILEGES` grants on `public` must be verified in local validation.
- **Trigger Dependencies:** 7 `supabase_functions.http_request` webhook triggers exist in `canonical_schema.sql`. In local tests, external webhook targets (e.g., Notion/n8n) must be stubbed or disabled so triggers do not fail or call external endpoints.
- **Seed & Reference Data:** Separated into `supabase/seed.sql` (already configured in `supabase/config.toml` under `[db.seed]`).

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase D: Schema Completeness Requirements | 100% | 0.0h |
