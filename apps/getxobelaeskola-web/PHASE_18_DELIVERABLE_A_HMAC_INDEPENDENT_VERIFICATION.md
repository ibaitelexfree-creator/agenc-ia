# PHASE 18 — DELIVERABLE A: HMAC INDEPENDENT VERIFICATION

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch / HEAD:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Date:** 2026-12-20

---

## 1. Findings
- **Canonical Format:** `<METHOD>\n<PATHNAME>\n<X-Notion-Timestamp>\n<X-Event-Id>\n<RAW_BODY_UTF8>`
- **Raw Body Preservation:** `src/app/api/internal/notion-m2m/sync/route.ts` reads `await req.text()` before `JSON.parse()`, preventing whitespace/key-order canonicalization drift.
- **Constant-Time Comparison:** `crypto.timingSafeEqual` is used after strict `^v1=([0-9a-f]{64})$` regex and buffer length validation.
- **Timestamp & Event ID:** `X-Notion-Timestamp` requires 10-digit Unix seconds within `NOTION_M2M_MAX_SKEW_SECONDS` (default `300`, bounded `30..900`); `X-Event-Id` requires UUIDv4.
- **Status:** **PASS** (static review + unit tests).
