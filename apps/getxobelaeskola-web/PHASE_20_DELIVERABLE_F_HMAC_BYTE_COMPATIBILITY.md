# PHASE 20 — DELIVERABLE F: HMAC BYTE COMPATIBILITY

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Canonical Format & Test Vectors
- **Receiver:** `POST /api/internal/notion-m2m/sync` reads `await req.text()` and verifies `HMAC-SHA256(<METHOD>\n<PATHNAME>\n<TIMESTAMP>\n<EVENT_ID>\n<RAW_BODY>)`.
- **PostgreSQL Caveat:** `20260403000001_notion_m2m_trigger_candidate.sql` must sign `v_body::jsonb::text` (or send raw text) so `pg_net` `jsonb` serialization matches the signed bytes byte-for-byte.
- **Status:** **CONDITIONAL PASS** (Node.js UTF-8/Unicode/whitespace verified in `route.test.ts`; live PostgreSQL `pgcrypto` + `pg_net` round-trip **BLOCKED**).
