# PHASE 17 — DELIVERABLE A: LEGACY INTEGRATION FORENSIC REVIEW

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Existing Legacy Integration Inventory
- **Legacy API Route:** `src/app/api/notion/sync/route.ts`
  - **Auth:** Cookie-based `requireAdmin()` (incompatible with Supabase database triggers).
  - **Allowed Tables in Route:** `profiles`, `cursos`, `ediciones_curso`, `inscripciones`, `embarcaciones`, `reservas_alquiler`, `mantenimiento_logs`.
- **Legacy Trigger Reference:** `supabase/notion_webhooks_instructions.sql`
  - **Target URL:** `https://getxobelaeskola.cloud/api/notion/sync?secret=${NOTION_SYNC_SECRET}&mode=pull&table=<table_name>`
  - **Issues:** Secret transmitted in URL query string (compromised; never repeated); `.cloud` domain not confirmed as operational; full `OLD`/`NEW` records in webhook payloads.
- **Notion Client:** `src/lib/services/notion-sync.ts` (`NotionSyncService`)
  - Uses `@notionhq/client` with `process.env.NOTION_TOKEN` and `createAdminClient()` for Supabase.
  - Maps tables via `scripts/table_to_notion_map.json` and `supabase_schema.json`.
- **Documented Trigger Tables:** `actividades`, `cursos`, `embarcaciones`, `habilidades`, `instructores`, `profiles`, `reservas_alquiler` (active production trigger state not queried remotely per safety restrictions).
