# Migration Plan — Mission 08

## Versioned Migrations Added
1. `supabase/migrations/20260401000000_security_remediation_rls.sql`
2. `supabase/migrations/20260401000001_security_remediation_rpc_and_integrity.sql`

## Safety & Compatibility
- **No destructive data changes:** Existing rows are preserved. `CHECK` constraints use `NOT VALID` so existing legacy rows do not block migration while enforcing constraints on all new writes.
- **Rollback:** Each policy/grant change can be reversed by dropping the new policy and restoring the previous policy/grant if needed.
- **Application Compatibility:**
  - `src/lib/stripe/webhook-handlers.ts` uses `service_role` for `confirm_course_enrollment` and `confirm_rental_booking`.
  - `src/app/api/peer-review/route.ts` uses `service_role` for `add_xp`.
  - `src/app/api/legal/consent/route.ts` and client inserts must match `auth.uid() = user_id`.
