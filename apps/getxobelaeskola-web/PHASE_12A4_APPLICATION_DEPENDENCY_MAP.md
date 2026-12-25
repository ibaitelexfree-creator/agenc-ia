# PHASE 12A.4 — APPLICATION DEPENDENCY MAP

- **Call Sites:** `src/app/api/notion/sync/route.ts` -> `src/lib/services/notion-sync.ts` (`NotionSyncService`) -> `@notionhq/client` (`NOTION_TOKEN`).
- **Core Business Coupling:** Database triggers fire asynchronously via `net.http_post`, so Notion failures do not roll back `profiles` or `reservas_alquiler` transactions.
- **Confidence:** `CONFIRMED`.
