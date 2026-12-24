# PHASE 21 — DELIVERABLE E: COMPLETED WORK REGISTER

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Purpose:** Prevent redundant static audits and repeated checks unless code or runtime evidence changes.

---

| Check / Workstream | Last Verified Phase | Last Verified Result | Condition to Rerun |
|--------------------|---------------------|----------------------|--------------------|
| Phase 17 M2M Unit Tests (`notion-m2m.ts` & route tests) | Phase 20 | **PASS** (29/29 mocked tests) | Only if `src/lib/security/notion-m2m.ts` or `/api/internal/notion-m2m/sync` changes. |
| Phase 18 Independent HMAC Review | Phase 18 / 20 | **CONDITIONAL PASS** (Node.js verified; SQL trigger needs `v_body::jsonb::text` fix) | Only when `20260403000001_notion_m2m_trigger_candidate.sql` is updated or live PostgreSQL is available. |
| Phase 19 Docker Diagnostics | Phase 19 | **BLOCKED** (`npipe:////./pipe/docker_engine` permission denied; no `psql`/`supabase` on `PATH`) | Only if operator grants Docker/PostgreSQL access or provisions a local DB. |
| Phase 20 Regression Tests (Vitest) | Phase 20 | **PASS** (`39/39` tests across security suites) | Only if source/test files change or live DB/Notion integration tests are added. |
| TypeScript (`tsc --noEmit --incremental false`) | Phase 20 | **PASS** (`0` errors) | Only if `.ts`/`.tsx` files are modified. |
| ESLint (`eslint`) | Phase 20 | **PASS** (`0` errors) | Only if `.ts`/`.tsx`/`.js`/`.mjs` files are modified. |
