# PHASE 12A.7 — SUPABASE NOTION TRIGGER ENDPOINT AUDIT

## Objective
Document the Supabase PostgreSQL triggers targeting `/api/notion/sync` based on Phase 12A.4–12A.6 evidence.

## Findings (`OPERATOR-SUPPLIED VERIFIED` from Phase 12A.4)
- **Production Project:** `xbledhifomblirxurtyv`
- **Observed Triggers:** `sync_notion_reservations` (1,545 requests), `sync_notion_profiles` (616 requests), `sync_notion_courses` (8 requests). Total: 2,169 `pg_net` requests.
- **Destination URL:** `https://getxobelaeskola.cloud/api/notion/sync` (obsolete/unrecognized `.cloud` domain, **does NOT match** confirmed production domain `https://getxobelaeskola.com`).
- **HTTP Method & Auth:** `POST` with synchronization secret in URL query parameters (`[REDACTED]`).
- **Origin:** Configured directly in the production Supabase database trigger/function definitions (not in `docker-compose.yml`).

## Limitations
- Exact SQL definitions for `actividades`, `embarcaciones`, `habilidades`, and `instructores` triggers were not re-queried (no live DB mutation/export).
