# SECURITY SUPABASE RLS AND GRANTS

**Phase:** Phase 13  
**Head SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop`)

## Controls Implemented (Static)
- `supabase/migrations/20260401000000_security_remediation_rls.sql` and `20260402000000_mission13_db_remediation.sql` enable RLS on `experiencias`, `indexing_log`, `intentos_evaluacion`, restrict `newsletters` and `newsletter_subscriptions`, and revoke excessive `anon`/`authenticated` grants.
- **Blocker:** Real PostgreSQL/Supabase instance is unavailable in the local Windows sandbox; `supabase/tests/mission08_rls_and_rpc_security.sql` has not been executed against a live database.
