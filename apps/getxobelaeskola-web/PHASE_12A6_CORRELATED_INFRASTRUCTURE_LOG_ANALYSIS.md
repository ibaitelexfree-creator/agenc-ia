# PHASE 12A.6 — CORRELATED INFRASTRUCTURE LOG ANALYSIS

- **Primary Correlation Target:** Request ID `2060` (`sync_notion_profiles`), `2026-12-19 11:19:43 UTC` -> HTTP `402` at `2026-12-19 11:19:44 UTC`.

## Layer-by-Layer Evidence Matrix

| Layer | Request received? | Status generated/forwarded | Evidence | Confidence |
|---|---|---|---|---|
| **Supabase `pg_net`** | Yes (ID `2060`) | Recorded HTTP `402` | `OPERATOR-SUPPLIED VERIFIED` (Phase 12A.4) | `CONFIRMED` |
| **DNS** | `NOT TESTED` | N/A | Sandbox blocked (`Access is denied`) | `BLOCKED` |
| **CDN/WAF** | `NOT TESTED` | `NOT TESTED` | No CDN/WAF logs | `NOT TESTED` |
| **Reverse proxy** | `NOT TESTED` | `NOT TESTED` | No Traefik/proxy logs | `NOT TESTED` |
| **Next.js** | `NOT TESTED` | App code cannot return `402` | `STATIC SOURCE VERIFIED` (`route.ts`, `middleware.ts`, `auth-guard.ts`) | `CONFIRMED` (code) / `NOT TESTED` (runtime) |
| **Notion API** | `NOT TESTED` | `NOT TESTED` | No `NotionSyncService` logs | `NOT TESTED` |
