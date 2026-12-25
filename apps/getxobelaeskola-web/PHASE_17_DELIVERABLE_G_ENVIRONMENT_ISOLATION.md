# PHASE 17 — DELIVERABLE G: ENVIRONMENT ISOLATION

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Environment Contract
- `NOTION_M2M_ENABLED`: Must be `'true'` (disabled by default in DEVELOP and local).
- `NOTION_M2M_SECRET`: Server-side only, minimum 32 characters (recommended 64-char hex / 256-bit entropy). Independent per environment; never reuse production secrets in DEVELOP.
- `NOTION_M2M_MAX_SKEW_SECONDS`: Optional, `30..900` (default `300`).
- **Fail-Closed:** Missing or malformed config returns `503 Service Unavailable`. No fallback to legacy query-string secret.
