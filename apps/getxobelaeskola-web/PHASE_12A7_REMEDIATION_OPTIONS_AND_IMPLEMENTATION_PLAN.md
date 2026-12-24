# PHASE 12A.7 — REMEDIATION OPTIONS AND IMPLEMENTATION PLAN

*(Design only — no implementation authorized)*

1. **Immediate Containment (Operator):** Disable or pause the production Supabase `pg_net` Notion triggers targeting `https://getxobelaeskola.cloud/api/notion/sync` and rotate the compromised sync secret.
2. **Target Endpoint:** Update production triggers to target `https://getxobelaeskola.com/api/webhooks/notion-sync` (and `https://develop.controlmanager.cloud/api/webhooks/notion-sync` for DEVELOP, disabled by default).
3. **M2M Authentication:** Implement HMAC-SHA256 (`X-Sync-Signature`, `X-Sync-Timestamp`, `X-Sync-Event-Id`) instead of query-string secrets or `requireAdmin()` browser cookies.
4. **Legacy Cleanup:** Replace remaining `getxobelaeskola.cloud` fallbacks in `next.config.mjs`, `src/lib/api-headers.ts`, and page metadata with `getxobelaeskola.com`.
