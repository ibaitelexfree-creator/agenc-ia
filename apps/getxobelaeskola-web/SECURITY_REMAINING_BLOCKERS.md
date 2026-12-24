# SECURITY REMAINING BLOCKERS

**Phase:** Phase 13  
**Head SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop`)

## Infrastructure & Operator Blockers
1. **Isolated PostgreSQL / Supabase Instance:** Unavailable in local Windows sandbox; blocks live execution of `supabase/tests/mission08_rls_and_rpc_security.sql` and multi-tenant RLS verification.
2. **VPS / Docker / Remote Linux CI:** `/opt/getxo-production/.env.develop` missing, no Docker daemon, and `gh` auth + Windows TLS block remote Linux CI.
3. **Credential Rotation & Git History:** Operator must execute `CREDENTIAL_ROTATION_RUNBOOK.md` and purge `.n8n_local/` / historical secrets.
4. **Notion M2M Webhook & `.cloud` HTTP 402:** Requires operator authorization for secret provisioning, Supabase trigger containment, and DNS/VPS routing.
