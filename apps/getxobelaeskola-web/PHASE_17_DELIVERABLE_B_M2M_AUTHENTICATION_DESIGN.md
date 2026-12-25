# PHASE 17 — DELIVERABLE B: M2M AUTHENTICATION DESIGN

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Endpoint & Headers
- **Endpoint:** `POST /api/internal/notion-m2m/sync`
- **Required Headers:**
  - `X-Notion-Signature`: `v1=<64-hex-chars>` (HMAC-SHA256)
  - `X-Notion-Timestamp`: 10-digit Unix epoch seconds
  - `X-Event-Id`: UUIDv4

## 2. Canonical Signing String
```text
<HTTP_METHOD>\n<REQUEST_PATHNAME>\n<X-Notion-Timestamp>\n<X-Event-Id>\n<RAW_BODY_UTF8>
```
- Verified over exact raw body bytes (`await req.text()`) before `JSON.parse()`.
- Compared using `crypto.timingSafeEqual` after strict hex length validation.
- Clock skew window: configurable via `NOTION_M2M_MAX_SKEW_SECONDS` (default `300`, bounded `30..900`).
