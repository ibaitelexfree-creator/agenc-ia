# PHASE 18 — DELIVERABLE D: TRIGGER CANDIDATE REVIEW

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Findings
- **File:** `supabase/migrations/20260403000001_notion_m2m_trigger_candidate.sql`
- **Signing & Serialization:** Uses `json_build_object(...)::TEXT` and `hmac(v_canonical::bytea, v_secret::bytea, 'sha256')` over the exact `v_body` string passed to `net.http_post(..., body := v_body::jsonb)`.
- **Important Caveat:** `net.http_post` in `pg_net` serializes `jsonb` when sending the HTTP body, which can reformat whitespace/key order compared to `json_build_object(...)::TEXT`. Before production cutover, `v_body` should be sent as `text` or signed from `v_body::jsonb::text` so sender and receiver bytes match identically.
- **Secret Handling:** Reads `current_setting('app.settings.notion_m2m_secret', true)` and fails closed if null.
- **Status:** **BLOCKED** (requires `pg_net` + `pgcrypto` in live PostgreSQL; not executed).
