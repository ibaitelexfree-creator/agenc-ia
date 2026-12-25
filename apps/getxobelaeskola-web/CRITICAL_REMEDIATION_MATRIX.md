# Critical Remediation Matrix — Mission 13

**Agent:** AGENT E — Integration, Regression & Adversarial Review  
**Date:** 2026-12-19

| ID | Severity | Description | Agent | Implementation Status | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CRIT-01** | Critical | `profiles` self-service role escalation | Agent A | Implemented (`trg_prevent_profile_privilege_escalation`) | Static/unit PASS; live DB **NOT TESTED** |
| **CRIT-02** | Critical | Incorrect `REVOKE` signatures on `confirm_*` RPCs | Agent A | Implemented (exact signatures + `search_path`) | Static/unit PASS; live DB **NOT TESTED** |
| **CRIT-03** | Critical | `enroll_student_atomic` anonymous & paid-course bypass | Agent A | Implemented (`auth.uid()` & `precio > 0` checks) | Static/unit PASS; live DB **NOT TESTED** |
| **CRIT-04** | Critical | Permissive client-write RLS on 5 tables | Agent A | Implemented (restricted to `service_role`) | Static/unit PASS; live DB **NOT TESTED** |
| **CRIT-05** | Critical | Infinite `bono_horas` duplication | Agent B | Implemented (`webhook-handlers.ts`, `actions/stripe.ts`) | **FAIL** in `api-payment-remediation.test.ts` |
| **CRIT-06** | Critical | `children_json:` exposure via `profiles.avatar_url` | Agent C | Implemented (`privacy-sanitizer.ts` on public/shared routes) | Unit PASS; DB schema migration pending |
| **CRIT-07** | Critical | Unauthenticated orchestrator & mission-control exposure | Agent D | Implemented (Traefik `admin-auth` BasicAuth) | Runtime **NOT TESTED** |
| **HIGH-01** | High | 50% membership discount bypass via `avatar_url` | Agent B | Implemented (server-side `status_socio` / `subscriptions`) | Unit PASS |
| **HIGH-02** | High | `"View tenant profiles"` PII exposure | Agent A | Implemented (dropped policy) | Live DB **NOT TESTED** |
| **HIGH-03** | High | Arbitrary XP & achievement unlocking | Agent B | Implemented (`403 Forbidden` on `POST /api/achievements`) | **FAIL** in `api-payment-remediation.test.ts` (received `401`) |
| **HIGH-04** | High | Untrusted `Origin` / `X-Forwarded-Host` in 5 Stripe routes | Agent B | Implemented (`getPublicOrigin`) | Unit PASS |
| **HIGH-05** | High | Login `returnTo` open redirects | Agent C | Implemented (`sanitizeReturnTo`) | Unit PASS |
| **HIGH-06** | High | Cross-tenant administrative access | Agent A / B | Implemented (tenant-scoped RLS + `requireAdmin`) | Live DB **NOT TESTED** |
| **HIGH-07** | High | Unrevoked `SECURITY DEFINER` RPCs | Agent A | Implemented (dynamic `DO $$` `search_path` hardening) | Live DB **NOT TESTED** |
| **HIGH-09** | High | Hardcoded secrets & production config | Agent D | Verified fail-closed env vars | Operator rotation pending; git untracking **BLOCKED** |
