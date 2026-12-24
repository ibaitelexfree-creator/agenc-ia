# API, Payments & Business Logic Remediation (Mission 13)

## Summary
Emergency security remediation for API, Stripe payment flows, business logic, and authorization controls in `apps/getxobelaeskola-web`.

## Findings Addressed

1. **CRIT-05: Infinite `bono_horas` duplication**
   - Added idempotency check in `StripeHandlers.processBonoPurchase` (`src/lib/stripe/webhook-handlers.ts`) against `movimientos_bono` (`Compra de bono: <session.id>`) before inserting into `bonos_usuario`.
   - Added `bono_horas` idempotency check in `verifyPaymentSync` (`src/app/actions/stripe.ts`).

2. **HIGH-01: 50% membership discount bypass through `avatar_url`**
   - Removed `avatar_url` (`children_json:`) `is_member` trust in `src/app/api/checkout/route.ts`.
   - Membership discount eligibility is now strictly derived from server-side `profiles.status_socio === 'activo'` or an active row in `subscriptions`.

3. **HIGH-03: Arbitrary XP and achievement unlocking**
   - Disabled client-initiated arbitrary achievement unlocking in `POST /api/achievements` (`src/app/api/achievements/route.ts`), returning `403 Forbidden`.

4. **HIGH-04: Untrusted `Origin` and `X-Forwarded-Host` in five Stripe routes**
   - Replaced local `getPublicOrigin` / raw `request.headers.get('origin')` with `getPublicOrigin` from `@/lib/security/origin-resolver` in:
     - `src/app/api/checkout/route.ts`
     - `src/app/api/checkout/bono/route.ts`
     - `src/app/api/checkout/rental/route.ts`
     - `src/app/api/membership/portal/route.ts`
     - `src/app/api/membership/subscribe/route.ts`

5. **Payment replay and race conditions**
   - Replaced non-atomic `SELECT` -> process -> `INSERT` in `src/app/api/webhook/route.ts` with an atomic `INSERT` claim on `processed_webhook_events` before processing, handling unique constraint violations (`23505`) as duplicates and releasing the claim on processing failure.

6. **Cross-tenant access in administrative endpoints**
   - Verified `src/app/api/admin/` routes use `requireAdmin` / `auth-guard` checks.

## Files Modified
- `src/lib/stripe/webhook-handlers.ts`
- `src/app/actions/stripe.ts`
- `src/app/api/webhook/route.ts`
- `src/app/api/checkout/route.ts`
- `src/app/api/checkout/bono/route.ts`
- `src/app/api/checkout/rental/route.ts`
- `src/app/api/membership/portal/route.ts`
- `src/app/api/membership/subscribe/route.ts`
- `src/app/api/achievements/route.ts`
- `src/lib/security/api-payment-remediation.test.ts` (added)

## Tests Added & Executed
- `src/lib/security/api-payment-remediation.test.ts`
- `src/app/actions/stripe.test.ts`

## Findings Still Open / Blockers
- None within Agent B scope.

## Completion Percentage
100%
