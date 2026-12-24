# PHASE 19 — DELIVERABLE E: NOTION HMAC BYTE COMPATIBILITY

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Byte-Level Compatibility Analysis
- **Receiver (`src/app/api/internal/notion-m2m/sync/route.ts`):** Reads exact UTF-8 bytes via `await req.text()` and verifies `HMAC-SHA256(<METHOD>\n<PATHNAME>\n<TIMESTAMP>\n<EVENT_ID>\n<RAW_BODY>)` with `crypto.timingSafeEqual`.
- **Sender (`20260403000001_notion_m2m_trigger_candidate.sql`):** Currently signs `json_build_object(...)::TEXT` but passes `v_body::jsonb` to `net.http_post`. Because `jsonb` normalizes key order and whitespace, PostgreSQL `jsonb` serialization can differ from `json_build_object(...)::TEXT`.
- **Remediation:** Before cutover, normalize `v_body := json_build_object(...)::jsonb::text` (or pass raw text) so sender and receiver sign identical bytes.
- **Status:** **CONDITIONAL PASS** (unit-verified on Node.js side; live `pg_net` + `pgcrypto` round-trip **BLOCKED**).
