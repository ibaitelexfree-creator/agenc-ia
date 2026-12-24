# PHASE 20 — DELIVERABLE K: REMAINING BLOCKERS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

1. **Environment Blocker:** `docker_engine` permission denied; no `psql`/`supabase` on `PATH`.
2. **Database Blocker:** Phase 16 RLS/RPCs and Phase 17/18 migrations not runtime-tested in PostgreSQL.
3. **HMAC Compatibility Blocker:** `trigger_notion_m2m_sync()` must sign `v_body::jsonb::text` before cutover.
4. **Notion API Blocker:** No authorized test Notion workspace/token.
5. **Production Certification Blocker:** Separate authorization required for secret provisioning, legacy secret rotation, and cutover.
