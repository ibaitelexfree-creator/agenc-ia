# SECURITY REMEDIATION MATRIX (MISSION 12)

| Mission | Domain | Key Controls Verified | Current Status | Remaining Operational / Env Gaps |
| :--- | :--- | :--- | :--- | :--- |
| **06** | Secrets | `.env.example` / `.env.production.example` sanitized; `scripts/secret-scan.mjs` passes (4545 files, 0 findings); `.github/workflows/secret-scan.yml` active | **CONDITIONAL PASS** | Credential rotation (`CREDENTIAL_ROTATION_RUNBOOK.md`); historical Git exposure; `.n8n_local/` still tracked in Git; `core.hooksPath` not set locally |
| **07** | Backend | `checkAuth()`, `requireAdmin()`, `requireInstructor()` in `src/lib/auth-guard.ts`; fail-closed `CRON_SECRET`; Notion RCE removed; PostgREST/UUID/GPX validation | **PASS (with minor gap)** | `src/app/api/student/micro-lecciones/route.ts` uses `getSession()` instead of `getUser()` |
| **08** | Database | RLS policies (`service_role`, owner `SELECT`, admin `SELECT`); RPC `EXECUTE` revoked from `PUBLIC`/`anon`/`authenticated`; `SECURITY DEFINER` `search_path` hardened | **CONDITIONAL PASS (Static)** | Isolated PostgreSQL/Supabase instance unavailable in sandbox; `supabase/tests/mission08_rls_and_rpc_security.sql` not executed |
| **09** | Frontend | `verifyPaymentSync` auth + ownership + idempotency; `oauth-redirect.ts` DEVELOP isolation; `session-hint.ts` UX-only cookie; `JsonLd.tsx` XSS escaping; `next.config.mjs` headers | **PASS** | None |
| **10** | Infra | Multi-stage non-root `Dockerfile`/`Dockerfile.develop`; `cap_drop: [ALL]`, `no-new-privileges:true`; CI `permissions:` blocks; hardened `deploy.sh` | **CONDITIONAL PASS** | `src/instrumentation.ts` does not run startup env validation; Docker daemon not running for live container validation |
