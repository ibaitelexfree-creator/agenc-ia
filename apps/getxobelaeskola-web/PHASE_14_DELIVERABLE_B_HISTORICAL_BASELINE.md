# PHASE 14 — DELIVERABLE B: HISTORICAL SECURITY BASELINE

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Consolidated Historical Baseline (Non-Overlapping)
Per the Master Security Handover, historical mission counts must not be naively summed due to cross-mission overlap. The authoritative baseline is:

| Mission | Scope | Critical | High | Medium | Low / Info | Total | Decision |
|---|---|---:|---:|---:|---:|---:|---|
| **Mission 01** | Application Security Audit (Consolidated) | 13 | 12 | 10 | 5 | 40 | FAIL |
| **Mission 02** | API Security (136 routes) | 10 | 24 | 29 | 9 | 72 | Historical |
| **Mission 04** | Security Audit (Service-role, XSS, Cookies) | 3 | 14 | 14 | 5 | 36 | Gate 2: PASS (static) |
| **Mission 05 / 10** | Infrastructure, Docker & DevOps | — | — | — | — | — | Static hardening |
| **Mission 06** | Secrets Management | — | — | — | — | — | Scanner clean; rotation pending |
| **Mission 07** | Forensic / App Security (Notion RCE, Cron) | — | — | — | — | — | CONDITIONAL PASS |
| **Mission 08 / 13** | PostgreSQL RLS & `SECURITY DEFINER` RPC | — | — | — | — | — | BLOCKED (not tested live) |
| **Mission 09** | Stripe & Frontend Security | — | — | — | — | — | Unit tested; live pending |
| **Mission 10.1** | Repository / CI Recovery | — | — | — | — | — | Pack corruption active |
| **Mission 11** | Security Gate | 7 | 9 | 11 | 6 | 33 | FAIL (45% at time) |
| **Phases 12A–12A.8** | Production Supabase Forensic & Notion M2M | — | — | — | — | — | CONDITIONAL PASS / BLOCKED |

## 2. Key Deduplicated Historical Themes
1. **Authentication & IDOR:** `getSession()` vs `getUser()`, `admin/update-profile` role escalation, missing ownership/tenant checks.
2. **Notion Sync & `.cloud` HTTP 402:** RCE/input validation, `requireAdmin()` vs query-param secret mismatch, exposed secret in SQL triggers.
3. **PostgreSQL RLS & `SECURITY DEFINER`:** 3 tables without RLS (`experiencias`, `indexing_log`, `intentos_evaluacion`), excessive `anon`/`authenticated` grants (including `TRUNCATE`), public `ALL` policies (`newsletters`, `newsletter_subscriptions`), `add_xp`/`evaluar_habilidades`/`merge_respuestas_autosave` missing `auth.uid()` checks.
4. **Stripe & Payments:** Discount bypass, webhook signature/idempotency, ownership validation.
5. **Cron Jobs:** `CRON_SECRET` fail-open fallback risks.
6. **Secrets & Config:** Historical `.env*` and `.n8n_local/` exposure; rotation pending.
7. **Docker & CI:** Non-root, `cap_drop`, `env-validation.mjs`, remote Linux CI blocked.
