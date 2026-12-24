# PHASE 17 — DELIVERABLE H: LEGACY TRANSITION PLAN

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Controlled Migration Strategy
1. Deploy `/api/internal/notion-m2m/sync` with `NOTION_M2M_ENABLED=false` initially.
2. Apply `supabase/migrations/20260403000000_notion_m2m_idempotency.sql` via approved DB pipeline.
3. Provision independent `NOTION_M2M_SECRET` (operator action) and enable `NOTION_M2M_ENABLED=true`.
4. Rotate/retire compromised legacy secret (operator action).
5. Apply candidate trigger `supabase/migrations/20260403000001_notion_m2m_trigger_candidate.sql` via approved migration.
6. Verify structured logs and `notion_m2m_events` rows; roll back by disabling `NOTION_M2M_ENABLED` if needed.
7. Retire `/api/notion/sync` only after all production triggers are confirmed migrated.
