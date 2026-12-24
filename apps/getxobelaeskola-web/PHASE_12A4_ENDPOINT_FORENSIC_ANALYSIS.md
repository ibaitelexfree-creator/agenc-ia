# PHASE 12A.4 — ENDPOINT FORENSIC ANALYSIS

- **File:** `src/app/api/notion/sync/route.ts` (lines 1–51).
- **Execution Flow:**
  1. `requireAdmin()` -> returns `401` on auth failure.
  2. Parses `mode` (`pull`/`push`) and `table` (allowlist of 7 tables) -> returns `400` on invalid input.
  3. Instantiates `NotionSyncService` (`src/lib/services/notion-sync.ts`) and calls `syncTable(table, mode)` -> returns `200` on success or `500` on exception.
- **Finding:** `route.ts` **never** returns HTTP `402`. **Confidence:** `CONFIRMED`.
