# Handoff — Mission 08

## Next Steps for Deployment & Verification
1. Start an isolated Supabase/PostgreSQL instance (`supabase start` or Docker) and run:
   ```bash
   supabase db reset
   psql -v ON_ERROR_STOP=1 -f supabase/tests/mission08_rls_and_rpc_security.sql
   ```
2. Inspect live production RLS configuration independently before applying migrations.
3. For Mission 07 / backend routes: verify any public profile endpoints use a dedicated public projection or `service_role` with explicit non-PII column selection, since `public.profiles` no longer allows anonymous `SELECT`.
