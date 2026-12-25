# PHASE 12A.6 — SYNCHRONIZATION REMEDIATION READINESS

*(Design only — no migrations, functions, triggers, routes, or credentials modified)*

1. **Architecture Validity:** The Phase 12A.5 M2M HMAC-SHA256 design remains valid.
2. **Endpoint Strategy:** Retain `/api/notion/sync` for browser `requireAdmin()` UI triggers, and add a dedicated `/api/webhooks/notion-sync` for `pg_net` M2M triggers.
3. **Authentication:** Replace query-string secrets with `X-Sync-Signature` (HMAC-SHA256), `X-Sync-Timestamp` (300s window), and `X-Sync-Event-Id` (UUID idempotency).
4. **PII & Security:** Send only `{ table, record_id, operation }` in trigger payloads; fetch full data server-side via `supabaseAdmin`.
5. **Environment Isolation:** Distinct `NOTION_SYNC_HMAC_SECRET` per environment; `NOTION_SYNC_ENABLED=false` in DEVELOP.
6. **Recovery:** Persist failed events in `notion_sync_queue` with bounded retries and dead-letter status.
