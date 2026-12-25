# PHASE 17 — DELIVERABLE F: NOTION OPERATION SECURITY

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Controls
- `NotionSyncService` uses server-side `process.env.NOTION_TOKEN` and `scripts/table_to_notion_map.json`.
- Callers cannot supply arbitrary Notion database IDs or URLs (rejected by `validateNotionM2MPayload`).
- Rate-limit (`429`) and sync failures are mapped to `503` / `502` with structured operational logging containing only `eventId`, `table`, `operation`, and `recordId` (no secrets or PII).
