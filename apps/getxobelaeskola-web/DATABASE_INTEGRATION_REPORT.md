# DATABASE INTEGRATION REPORT (MISSION 12)

**Scope:** Coordination of Mission 07 (Backend) and Mission 08 (Database)

## 1. Static Verification of Mission 08 Migrations
- **`supabase/migrations/20260401000000_security_remediation_rls.sql`**:
  - Replaced overly permissive `USING (true)` policies on `processed_webhook_events`, `subscriptions`, and `stripe_audit_logs` with `TO service_role` policies, plus owner `SELECT` on `subscriptions` (`auth.uid() = user_id`) and admin `SELECT` on `stripe_audit_logs` (`rol = 'admin'`).
  - Enforced `auth.uid() = user_id` on `legal_consents` `INSERT`; restricted `session_edits` `INSERT` to `service_role` or staff (`admin`, `instructor`).
  - Dropped public `SELECT` policy on `profiles`; enforced `security_invoker = true` on `public.esquema_cursos`.
- **`supabase/migrations/20260401000001_security_remediation_rpc_and_integrity.sql`**:
  - Revoked `PUBLIC`, `anon`, and `authenticated` `EXECUTE` on `add_xp(UUID, INT)`, `confirm_course_enrollment(UUID, UUID, TEXT, INT)`, and `confirm_rental_booking(UUID, UUID, TEXT, INT)`, granting `EXECUTE` exclusively to `service_role`.
  - Hardened `registrar_curso_gratuito(UUID)` and helper functions with `SET search_path = public, pg_temp`.
  - Added non-negative `CHECK` constraints (`NOT VALID`) and `UNIQUE` partial indexes on `stripe_session_id`.

## 2. Backend Alignment
- `src/lib/supabase/admin.ts` (`createAdminClient()`) is server-only and used by `/api/webhook` and `StripeHandlers` to write to `stripe_audit_logs`, `processed_webhook_events`, and invoke `confirm_rental_booking` — matching the `service_role` RLS/RPC contracts.
- `add_xp`, `confirm_course_enrollment`, and `registrar_curso_gratuito` are not called from any unprivileged client/API route.

## 3. Unverified Controls (Requires Isolated DB)
- Execution of `supabase/tests/mission08_rls_and_rpc_security.sql` against an isolated PostgreSQL/Supabase instance (Docker daemon not running in workspace).
- Runtime validation of `NOT VALID` constraints and live RLS negative tests.
