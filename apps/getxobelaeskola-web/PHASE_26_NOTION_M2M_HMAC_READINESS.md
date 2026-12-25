# PHASE 26 — NOTION M2M HMAC READINESS

**Mission:** Phase 26 — Database Initialization Package Audit & Authoritative Rental Schema Acquisition

---

## 1. Validation Tiers

- **Unit-level HMAC compatibility:** Verified in Vitest (`src/app/api/internal/notion-m2m/sync/route.test.ts` with mocked DB/requests).
- **PostgreSQL trigger byte serialization:** `20260403000001_notion_m2m_trigger_candidate.sql` signs `v_body` (`json_build_object(...)::TEXT`) but passes `body := v_body::jsonb` to `net.http_post`. Must sign `v_body::jsonb::text` so the canonical string matches the exact JSON bytes sent over HTTP.
- **Actual `pg_net` asynchronous delivery:** Cannot be certified in standard `postgres:15` (requires managed Supabase `pg_net` worker).
