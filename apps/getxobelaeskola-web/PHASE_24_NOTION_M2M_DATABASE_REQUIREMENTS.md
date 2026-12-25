# PHASE 24 — NOTION M2M DATABASE REQUIREMENTS

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation  
**Sources:**
- `supabase/migrations/20260403000000_notion_m2m_idempotency.sql`
- `supabase/migrations/20260403000001_notion_m2m_trigger_candidate.sql`
- `src/lib/security/notion-m2m.ts`
- `src/app/api/internal/notion-m2m/sync/route.ts`

---

## 1. `public.notion_m2m_events` Requirements

From `20260403000000_notion_m2m_idempotency.sql`:
- **Primary Key:** `event_id UUID PRIMARY KEY` (enforces `23505` unique violation for replay protection).
- **Columns:** `source_table TEXT NOT NULL`, `operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE'))`, `record_id TEXT NOT NULL`, `status TEXT NOT NULL CHECK (status IN ('processing', 'completed', 'failed'))`, `error_code TEXT NULL`, `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`, `completed_at TIMESTAMPTZ NULL`, `expires_at TIMESTAMPTZ NOT NULL`.
- **Indexes:** `idx_notion_m2m_events_expires_at`, `idx_notion_m2m_events_status_created_at`.
- **RLS & Privileges:** `ENABLE ROW LEVEL SECURITY`; `REVOKE ALL` from `PUBLIC`, `anon`, `authenticated`; `GRANT ALL` to `service_role`.
- **Atomic Retry:** `route.ts` (lines 77–84) claims `failed` events via `UPDATE ... SET status = 'processing', error_code = null WHERE event_id = ... AND status = 'failed'`.

---

## 2. Trigger Payload Serialization & HMAC Mismatch Finding

In `20260403000001_notion_m2m_trigger_candidate.sql`:
- Lines 26–34: `v_body` is constructed with `json_build_object(...)::TEXT`, and `v_sig` is computed over `v_canonical` containing `v_body`.
- Line 44: `net.http_post(..., body := v_body::jsonb)`.
- **Critical Finding:** Casting `TEXT` to `jsonb` in PostgreSQL **reorders keys** (by key length, then lexicographically) and normalizes whitespace. Consequently, `net.http_post` transmits `v_body::jsonb::text`, which does **not** match `v_body` signed in `v_sig`.
- **Requirement:** The trigger must sign `v_body::jsonb::text` (or construct `v_body` via `jsonb_build_object(...)::text`) so the signed canonical string matches the exact JSON bytes received by `POST /api/internal/notion-m2m/sync`.
- **Runtime Note:** `pg_net` (`net.http_post`) is not available in standard `postgres:15`. A local stub can verify SQL/HMAC payload construction, but cannot certify async HTTP delivery.
