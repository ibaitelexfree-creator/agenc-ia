# 04 — GRANT G1–G5 AND EFFECTIVE RLS AUDIT

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)

---

## D1 & D2. Catalog & Effective RLS Verification (CATALOG VERIFIED)

Querying `information_schema.table_privileges`, `pg_class`, and `pg_policy` in `getxo_sec_test`:
- **Table Privileges:** `authenticated`, `anon`, `service_role`, and `PUBLIC` currently have **0 rows** in `information_schema.table_privileges` for `profiles`, `legal_consents`, `stripe_audit_logs`, `session_edits`, and `inscripciones`.
- **RLS Status:** All 5 tables have `relrowsecurity = true` and `relforcerowsecurity = false`.

---

## D3 & D4. G1–G5 Decision Matrix

| Grant | Target | Proposed Privilege | App Consumer (STATIC VERIFIED) | Effective RLS (CATALOG VERIFIED) | Decision |
|---|---|---|---|---|---|
| **G1** | `public.profiles` | `SELECT` to `authenticated` | `academy/leaderboard/route.ts` (uses server client, but should use RPC instead of broad `SELECT`) | `Perfiles propios` (`auth.uid() = id`), `Users can view own profile` (`auth.uid() = id`). Note: `SELECT` on own profile is needed by `requireAuth()`, but broad leaderboard `SELECT` is NOT needed if RPC is used. | **REQUIRES MODIFICATION** (Scope to own row / use RPC for leaderboard) |
| **G2** | `public.legal_consents` | `INSERT` to `authenticated` | `src/app/api/legal/consent/route.ts` | `Users can insert own legal_consents` (`WITH CHECK (auth.uid() = user_id)`) | **REQUIRED** |
| **G3** | `public.stripe_audit_logs` | `SELECT` to `authenticated` | `src/app/api/webhook/route.ts` (uses `service_role` / admin) | `Admins can view stripe_audit_logs` (`rol = 'admin'`) | **NOT REQUIRED** (Webhook uses `service_role`; no authenticated client `SELECT` found) |
| **G4** | `public.session_edits` | `INSERT` to `authenticated` | `src/app/api/admin/sessions/update/route.ts` | `Service role or staff can insert session_edits` (`rol IN ('admin', 'instructor')`) | **REQUIRED** (for authenticated admin/instructor routes) |
| **G5** | `public.inscripciones` | `SELECT` to `authenticated` | `src/app/api/student/dashboard-stats/route.ts`, `src/app/[locale]/instructor/page.tsx`, etc. | `Inscripciones propias` (`auth.uid() = perfil_id`) | **REQUIRED** |
