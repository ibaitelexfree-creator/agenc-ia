# SECURITY SECURITY DEFINER RPC REMEDIATION

**Phase:** Phase 13  
**Head SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop`)

## Controls Implemented (Static)
- `supabase/migrations/20260401000001_security_remediation_rpc_and_integrity.sql` hardens `search_path`, revokes `EXECUTE` from `PUBLIC`/`anon`/`authenticated` where appropriate, and preserves trigger execution boundaries for `add_xp`, `evaluar_habilidades`, `merge_respuestas_autosave`, `registrar_actividad_alumno`, `verificar_desbloqueos_dependencias`, `completar_desafio_diario`, `es_staff`, and `get_or_create_weekly_challenge`.
- **Blocker:** Live PostgreSQL execution of `supabase/tests/mission08_rls_and_rpc_security.sql` is `BLOCKED` in the local sandbox.
