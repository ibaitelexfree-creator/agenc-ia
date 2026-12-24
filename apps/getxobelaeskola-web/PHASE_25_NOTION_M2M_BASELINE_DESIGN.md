# PHASE 25 — NOTION M2M BASELINE DESIGN

**Mission:** Phase 25 — Controlled PostgreSQL Baseline Construction & Schema Reconciliation

---

## 1. `public.notion_m2m_events` (`20260403000000_notion_m2m_idempotency.sql`)

- **Primary Key:** `event_id UUID PRIMARY KEY` (enforces `23505` replay protection).
- **Constraints:** `operation IN ('INSERT', 'UPDATE', 'DELETE')`, `status IN ('processing', 'completed', 'failed')`.
- **RLS & Privileges:** `ENABLE ROW LEVEL SECURITY`; `REVOKE ALL` from `PUBLIC`, `anon`, `authenticated`; `GRANT ALL` to `service_role`.
- **Status:** **Designed / Ready for Migration Phase** (requires `service_role`).

## 2. `public.trigger_notion_m2m_sync()` (`20260403000001_notion_m2m_trigger_candidate.sql`)

- **HMAC Serialization Issue:** The candidate trigger signs `v_body` (`json_build_object(...)::TEXT`) but passes `body := v_body::jsonb` to `net.http_post`. Casting to `jsonb` reorders keys and normalizes whitespace, so `net.http_post` transmits `v_body::jsonb::text`.
- **Requirement:** Must sign `v_body::jsonb::text` and be validated against actual HTTP serialization behavior.
- **Status:** **Designed / Requires `pg_net` + HMAC Fix** (do not execute in Phase 25).
