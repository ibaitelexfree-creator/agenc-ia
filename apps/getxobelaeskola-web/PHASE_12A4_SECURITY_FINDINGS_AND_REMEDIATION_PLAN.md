# PHASE 12A.4 — SECURITY FINDINGS AND REMEDIATION PLAN

1. **CRITICAL — Compromised Sync Secret in URL:** Rotate the exposed Notion sync secret and move trigger auth to an `Authorization: Bearer` header or signed HMAC.
2. **HIGH — HTTP 402 Upstream Block:** Inspect hosting/proxy logs on `getxobelaeskola.cloud` to identify the exact upstream component returning `402`.
3. **MEDIUM — Unthrottled Triggers & PII Payload:** Filter trigger payloads to non-PII fields or batch sync via cron; add dead-letter logging.
