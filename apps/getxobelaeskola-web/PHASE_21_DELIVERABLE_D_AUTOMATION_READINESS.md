# PHASE 21 — DELIVERABLE D: AUTOMATION READINESS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Current Automation Inventory

| Component | File / Path | Runtime Dependency | Readiness |
|-----------|-------------|-------------------|-----------|
| Vitest Security & M2M Suite | `src/lib/security/*.test.ts` | None (mocked) | **READY** (39/39 passing) |
| TypeScript Compiler | `tsconfig.json` | None | **READY** (`0` errors) |
| ESLint | `eslint` | None | **READY** (`0` errors) |
| RLS & RPC SQL Test Suite | `supabase/tests/mission08_rls_and_rpc_security.sql` | Isolated PostgreSQL 15+ + baseline schema | **READY** (awaiting DB) |
| Idempotency Migration | `supabase/migrations/20260403000000_notion_m2m_idempotency.sql` | Isolated PostgreSQL 15+ + Supabase roles | **READY** (awaiting DB) |
| M2M Trigger Candidate | `supabase/migrations/20260403000001_notion_m2m_trigger_candidate.sql` | `pgcrypto`, `pg_net`, `app.settings.*` | **CONDITIONAL** (requires `v_body::jsonb::text` fix before cutover) |

---

## 2. Credential & Isolation Safeguards

1. **No Hardcoded Credentials:** All runtime tests must read `DATABASE_URL`, `NOTION_M2M_SECRET`, and `NOTION_API_KEY` from environment variables or a gitignored `.env.test.local`.
2. **Mandatory Pre-Flight Isolation Check:** No automated SQL test script should execute without first asserting:
   - `current_database() = 'getxo_sec_test'`
   - Loopback/local host (`127.0.0.1` or `localhost`)
   - Non-production environment (`NODE_ENV !== 'production'`).
