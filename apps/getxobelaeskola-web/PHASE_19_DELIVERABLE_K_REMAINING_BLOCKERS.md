# PHASE 19 — DELIVERABLE K: REMAINING BLOCKERS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

1. **Local/PostgreSQL Runtime Blocker (HIGH):** `npipe:////./pipe/docker_engine` permission denied; no `psql`/`supabase` CLI on `PATH`. Operator must run PostgreSQL 15+ outside sandbox.
2. **Notion Test Workspace Blocker (MEDIUM):** No authorized test Notion workspace/token provisioned for live API integration.
3. **Trigger `jsonb` Serialization Alignment (MEDIUM):** Candidate trigger must sign `v_body::jsonb::text` before cutover.
4. **Production Authorization Blocker (HIGH):** Production cutover, secret provisioning, and legacy secret rotation require separate explicit authorization.
