# PHASE 14 — DELIVERABLE D: CRITICAL & HIGH REMEDIATION PLAN

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

Ordered by: (1) Exploitability, (2) Impact, (3) Exposure, (4) Privileges required, (5) Affected data, (6) Dependencies, (7) Ease of validation.

---

## Priority 1 — SEC-04 & SEC-05: PostgreSQL RLS, Grants (`TRUNCATE`), & `SECURITY DEFINER` RPCs (Critical)
- **Why #1:** Three public tables lack RLS (`experiencias`, `indexing_log`, `intentos_evaluacion`), `anon`/`authenticated` hold `TRUNCATE` and write grants on 11+ sensitive tables, `newsletters`/`newsletter_subscriptions` have public `ALL` policies, and `add_xp`/`evaluar_habilidades`/`merge_respuestas_autosave` lack `auth.uid()` checks.
- **Action:** Establish authoritative schema export (DDL-only from non-prod/authorized source) → run `supabase/tests/mission08_rls_and_rpc_security.sql` in isolated Docker PostgreSQL → verify `20260401*` & `20260402*` migrations.

## Priority 2 — SEC-01: Credential Rotation & Historical Secret Purge (Critical)
- **Why #2:** Static scanner is clean (0 findings), but previously exposed Supabase service-role JWTs, Notion trigger secret, and `.n8n_local/` credentials remain valid until rotated.
- **Action:** Operator executes `CREDENTIAL_ROTATION_RUNBOOK.md` and purges `.n8n_local/` / Git history.

## Priority 3 — SEC-09: Notion M2M Authentication & `.cloud` Trigger Containment (High)
- **Why #3:** Production triggers send PII (`profiles`, `reservas_alquiler`) to `getxobelaeskola.cloud/api/notion/sync` with a compromised query-param secret, while `/api/notion/sync` expects `requireAdmin()` cookies.
- **Action:** Implement dedicated HMAC-SHA256 M2M endpoint (see Deliverable F), rotate trigger secret, disable sync in DEVELOP.

## Priority 4 — SEC-02: Auth / IDOR Runtime Verification (Critical)
- **Why #4:** Unit tests pass (639/639) and `micro-lecciones/route.ts` now uses `getUser()`, but runtime integration against real Supabase Auth/RLS is unverified.
- **Action:** Execute integration tests against isolated Supabase/PostgreSQL.

## Priority 5 — SEC-06: Stripe TEST Webhook & Payment Integrity (High)
- **Why #5:** Unit tests pass (`stripe.test.ts` 4/4), but live Stripe TEST webhook signature, idempotency, and discount/bono integrity require runtime verification.
- **Action:** Test with Stripe CLI / TEST mode in staging/DEVELOP (never Stripe LIVE).

## Priority 6 — SEC-07 & SEC-08: Cron `CRON_SECRET` & Docker/CI Hardening (High)
- **Why #6:** Static/unit checks pass, but `/opt/getxo-production/.env.develop` is missing and remote Linux CI (`linux-ci-recovered.yml`) is blocked.
- **Action:** Operator provisions `.env.develop` (`600`, `root:root`); verify Docker non-root, `cap_drop`, and `env-validation.mjs` in runtime.
