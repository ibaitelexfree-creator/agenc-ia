# PHASE 05C.2 - PERMISSIONS REPORT
Timestamp: 2026-12-20 22:00 +07
Mode: documentation/code review only. NO SQL executed, NO database connection made in this phase.
Evidence base: Phase 05B/05C.1 live results, repo migration 20260218203000, src/app/api/weather/route.ts, src/app/api/tools/wind/route.ts, sync-environmental-data.js.

## Executive summary
The final SQL grants ALL to postgres and service_role, nothing to PUBLIC/anon/authenticated, enables RLS with no policies, and verifies the result inside the same transaction.

## Findings
1. Supabase default privileges (VERIFIED only indirectly): the live weather_logs table shows anon, authenticated, service_role and postgres all holding ALL privileges, which is the signature of Supabase's ALTER DEFAULT PRIVILEGES in schema public. New tables will therefore be created with ALL for anon/authenticated unless revoked. The pg_default_acl catalog was NOT queried (no connection in this phase); a read-only pre-flight query is listed in the execution plan.
2. TRUNCATE/REFERENCES/TRIGGER are not governed by RLS, so enabling RLS alone is not enough. The SQL REVOKEs ALL from PUBLIC, anon and authenticated and the verification block checks SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES and TRIGGER for both roles (has_table_privilege includes PUBLIC grants).
3. postgres: table owner (creator) and BYPASSRLS=true (verified in Phase 05B). service_role: BYPASSRLS in Supabase; explicit GRANT ALL added. The verification block asserts SELECT/INSERT/UPDATE/DELETE for both. postgres is also named in GRANT for clarity (no-op for the owner).
4. Sequences: none (uuid default via gen_random_uuid(), core in PostgreSQL 13+). No sequence grants needed.
5. Default privileges are NOT altered: that is a project-wide change and out of scope.

## Public read on weather_history: decision
- The repo migration creates a public SELECT policy ("Public weather history access", USING true).
- The only reader found in src is src/app/api/weather/route.ts using createAdminClient (service role), which bypasses RLS. No browser-side supabase query to weather_history exists in src.
- Recommendation: service_role-only read (least privilege), so no public policy and no SELECT grant to anon/authenticated. Weather data is not sensitive, so the original public policy is acceptable if you prefer it; it would need an extra policy plus GRANT SELECT to anon, authenticated. Your decision required (default in the SQL: service_role only).
- Consequence: the live table will intentionally differ from the original migration (no public policy). Document in migration history (see plan).

## Existing-table observation (not changed)
weather_logs gives anon/authenticated ALL incl. TRUNCATE (RLS blocks DML but not TRUNCATE). Not part of this SQL; separate hardening proposal.

## Results
Privilege design: PASS. Live default-ACL confirmation: NOT VERIFIED (pre-flight query planned).
