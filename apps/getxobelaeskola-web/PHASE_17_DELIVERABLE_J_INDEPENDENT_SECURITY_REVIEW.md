# PHASE 17 — DELIVERABLE J: INDEPENDENT SECURITY REVIEW

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Security Checklist
- **Timing leaks:** Mitigated via `crypto.timingSafeEqual` after length validation.
- **Body canonicalization:** Verified over raw `req.text()` before `JSON.parse()`.
- **Replay & race conditions:** Mitigated via `notion_m2m_events` primary key (`23505`) and atomic `failed -> processing` claim; live PostgreSQL concurrency not yet runtime-tested.
- **PII & SSRF:** Strict table/field allowlist; no arbitrary URLs or Notion database IDs accepted.
- **Environment isolation:** Disabled by default (`NOTION_M2M_ENABLED !== 'true'`), no legacy secret fallback.
