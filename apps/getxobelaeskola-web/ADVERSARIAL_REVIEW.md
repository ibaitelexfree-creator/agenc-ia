# ADVERSARIAL REVIEW (AGENT E)

**Mission:** 13.1 — Security Remediation Stabilization & Regression Closure

1. **Concurrent Stripe Webhook Replay (`bono_horas`):** `processBonoPurchase` checks `movimientos_bono` for `Compra de bono: ${session.id}` before inserting into `bonos_usuario`. However, without a DB-level `UNIQUE` constraint on `movimientos_bono(descripcion)` or atomic claim on `processed_webhook_events`, two simultaneous requests before the first commits could race in live PostgreSQL.
2. **Unauthorized Achievement Requests:** `POST /api/achievements` deterministically returns `403`, and `GET /api/achievements` returns `401` when unauthenticated.
3. **Profile Role Escalation & Cross-Tenant Access:** `prevent_profile_privilege_escalation` trigger blocks `rol`, `tenant_id`, `xp`, `total_xp` changes by non-admins; **NOT TESTED** against live PostgreSQL.
4. **Open Redirects & Minors Privacy:** Verified via unit tests (`privacy-sanitizer.test.ts` 8/8, `oauth-redirect.test.ts` 19/19).
5. **Sandbox Blockers:** ESLint (`next lint`) failed with `EPERM` on `.next/cache/eslint`; live PostgreSQL and Docker Compose were not executed.
