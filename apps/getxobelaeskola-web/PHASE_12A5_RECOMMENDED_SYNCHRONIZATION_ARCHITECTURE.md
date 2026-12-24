# PHASE 12A.5 — RECOMMENDED SYNCHRONIZATION ARCHITECTURE

*(Design only — no implementation authorized)*

## Core Design Principles
1. **Decouple Machine-to-Machine (M2M) from Browser Admin Auth:**
   - Keep `/api/notion/sync` (or a dedicated `/api/webhooks/notion-sync`) separate from `requireAdmin()` cookie sessions.
2. **HMAC-SHA256 Request Signing + Replay Protection:**
   - Headers: `X-Sync-Signature` (HMAC-SHA256 of `timestamp + "." + rawBody`), `X-Sync-Timestamp` (reject if >300s skew), `X-Sync-Event-Id` (UUID for idempotency).
   - **Trade-off:** Requires `pgcrypto` in PostgreSQL to compute HMAC, but eliminates query-string secret exposure in proxy/CDN logs.
3. **Environment Isolation:**
   - Separate `NOTION_SYNC_HMAC_SECRET` per environment (Production vs. DEVELOP), with an explicit `NOTION_SYNC_ENABLED=false` kill-switch in DEVELOP.
4. **Reliability & Dead-Letter Handling:**
   - Persist failed sync events in a `notion_sync_queue` table with `attempts`, `last_error`, and `status` (`pending`, `completed`, `dead_letter`) for bounded retries.
