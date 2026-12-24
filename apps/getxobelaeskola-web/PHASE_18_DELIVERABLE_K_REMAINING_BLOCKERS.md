# PHASE 18 — DELIVERABLE K: REMAINING BLOCKERS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

1. **Docker/PostgreSQL Runtime Unavailable:** `npipe:////./pipe/docker_engine` permission denied in sandbox.
2. **Trigger `jsonb` Serialization Alignment:** `trigger_notion_m2m_sync()` should sign `v_body::jsonb::text` (or send raw text) before production cutover.
3. **Operator Secret Provisioning & Legacy Rotation:** Requires separate authorization.
