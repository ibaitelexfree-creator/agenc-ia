# PHASE 17 — DELIVERABLE D: REPLAY PROTECTION AND IDEMPOTENCY

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Durable Persistence Design
- **Migration:** `supabase/migrations/20260403000000_notion_m2m_idempotency.sql` (not executed against production).
- **Table:** `public.notion_m2m_events` (`event_id UUID PRIMARY KEY`, `source_table`, `operation`, `record_id`, `status IN ('processing','completed','failed')`, `error_code`, `created_at`, `completed_at`, `expires_at`).
- **RLS:** Enabled; all grants revoked from `PUBLIC`, `anon`, `authenticated`; granted to `service_role` only.
- **Concurrency & Retry:**
  - Duplicate `completed` or `processing` events return `409 Conflict`.
  - Previously `failed` events can be atomically re-claimed (`status = 'processing' WHERE status = 'failed'`).
  - Retention: 7 days (`expires_at`).
  - Fail-closed: if persistence is unavailable, returns `503 Service Unavailable` without calling Notion.
- **Runtime Status:** Verified with mocked Supabase client in Vitest; live PostgreSQL execution remains **BLOCKED** (Docker/PostgreSQL unavailable in sandbox).
