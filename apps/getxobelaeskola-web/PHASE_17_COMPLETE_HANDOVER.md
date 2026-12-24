# PHASE 17 COMPLETE HANDOVER

**Mission:** Phase 17 — Notion M2M Secure Integration  
**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Mission Overview & Executive Decision
**CONDITIONAL PASS** — Implemented `/api/internal/notion-m2m/sync` with HMAC-SHA256 authentication, strict timestamp skew validation, UUIDv4 `X-Event-Id` durable replay protection, minimal non-PII event payload allowlisting, and fail-closed environment isolation. All 28 Vitest tests (`24` new M2M security tests + `4` existing `notion-sync.test.ts` tests) pass with mocked Notion/Supabase clients. Live PostgreSQL runtime verification and operator secret provisioning remain blocked/pending. Production modifications remain **STRICTLY PROHIBITED**.

---

## 2. Deliverable A — Legacy Integration Forensic Review
- **Legacy API Route:** `src/app/api/notion/sync/route.ts` (uses cookie-based `requireAdmin()`).
- **Legacy Trigger Reference:** `supabase/notion_webhooks_instructions.sql` (posts to `https://getxobelaeskola.cloud/api/notion/sync?secret=...`, secret compromised and never repeated).
- **Notion Client:** `src/lib/services/notion-sync.ts` (`NotionSyncService`).
- **Documented Trigger Tables:** `actividades`, `cursos`, `embarcaciones`, `habilidades`, `instructores`, `profiles`, `reservas_alquiler`.

---

## 3. Deliverable B & C — M2M Authentication & HMAC Implementation
- **Endpoint:** `POST /api/internal/notion-m2m/sync` (`src/app/api/internal/notion-m2m/sync/route.ts`).
- **Security Module:** `src/lib/security/notion-m2m.ts`.
- **Canonical String:** `<METHOD>\n<PATHNAME>\n<X-Notion-Timestamp>\n<X-Event-Id>\n<RAW_BODY_UTF8>`.
- **Verification:** `crypto.timingSafeEqual` over `v1=<64-hex>` HMAC-SHA256 signature computed on raw body bytes before `JSON.parse()`.

---

## 4. Deliverable D — Replay Protection & Idempotency
- **Migration:** `supabase/migrations/20260403000000_notion_m2m_idempotency.sql` (`public.notion_m2m_events`, RLS enabled, `service_role` only, 7-day `expires_at`).
- **Behavior:** Duplicate `completed`/`processing` returns `409 Conflict`; `failed` allows atomic retry claim; persistence failure fails closed with `503`.

---

## 5. Deliverable E & F — Minimal Payload Contract & Notion Security
- **Max Body:** `8192` bytes (`413` if exceeded).
- **Allowlist:** `eventType: 'db.record.changed'`, `operation: 'INSERT' | 'UPDATE' | 'DELETE'`, `table` in 7 allowed tables, strict per-table non-PII `fields`. Arbitrary Notion database IDs, URLs, and PII fields are rejected (`400`).

---

## 6. Deliverable G & H — Environment Isolation & Legacy Transition
- **Env Vars:** `NOTION_M2M_ENABLED='true'` required (disabled by default); `NOTION_M2M_SECRET` (>= 32 chars, independent per environment); `NOTION_M2M_MAX_SKEW_SECONDS` (`30..900`, default `300`).
- **Candidate Trigger:** `supabase/migrations/20260403000001_notion_m2m_trigger_candidate.sql` (not executed).

---

## 7. Deliverable I, J & K — Test Results, Security Review & Blockers
- **Vitest:** `28/28` passed (`src/app/api/internal/notion-m2m/sync/route.test.ts` + `src/lib/services/notion-sync.test.ts`).
- **Remaining Blockers:** Live PostgreSQL runtime execution of migrations; operator secret provisioning and legacy secret rotation; production cutover authorization.
- **Deployment Authorization Status:** DEVELOP deployment **NOT AUTHORIZED**; Production deployment **NOT AUTHORIZED**.
