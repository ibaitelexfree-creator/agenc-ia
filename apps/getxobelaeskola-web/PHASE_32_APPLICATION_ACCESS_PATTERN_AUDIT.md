# PHASE 32 — APPLICATION ACCESS-PATTERN AUDIT

**Date:** 2026-12-22

| Source File | Operation | Role Used | Expected Authorization |
|---|---|---|---|
| `src/app/api/membership/subscribe/route.ts` (L25–31) | `.from('subscriptions').select('id').eq('user_id', user.id)` | `authenticated` | Direct `SELECT` of own active subscription |
| `src/app/actions/stripe.ts` (L53) | `.from('subscriptions').select('id')` | `service_role` (`createAdminClient()`) | Backend idempotency check |
| `src/app/api/webhook/route.ts` (L85, L111) | `.from('subscriptions')` | `service_role` | Stripe webhook state sync |
| `src/app/api/checkout/route.ts` (L206) | `.from('subscriptions')` | `authenticated` / server | Checkout subscription check |
