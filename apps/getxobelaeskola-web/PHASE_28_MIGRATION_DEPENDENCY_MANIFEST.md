# PHASE 28 — MIGRATION DEPENDENCY MANIFEST

**Mission:** Phase 28 — Core Schema Initialization, Security Remediation & Mission 08 Runtime Testing

---

## 1. Classification Summary

| Classification | Migrations / Files | Notes |
|---|---|---|
| **REQUIRED** | `supabase/schema.sql` (core `cursos`, `profiles`, `inscripciones`), `20240101000000_fix_missing_cursos.sql`, `20240101000022_legal_consents.sql`, `20240101000037_robust_stripe_system.sql`, `20240101000050_premium_stripe_audit.sql`, `20240101000053_create_session_edits.sql`, `20260401000000_security_remediation_rls.sql`, `20260401000001_security_remediation_rpc_and_integrity.sql`, `20260402000000_mission13_db_remediation.sql` | Non-rental core tables + Phase 16 remediation |
| **EXCLUDED** | Rental-related (`reservas_alquiler`, `servicios_alquiler` alters/indexes), GIS (`postgis`), AI (`vector`), Notion M2M (`20260403*`) | Outside Phase 28 non-rental scope or missing DDL |
| **BLOCKED** | `confirm_rental_booking` test in `mission08_rls_and_rpc_security.sql` | Missing authoritative `reservas_alquiler` / `servicios_alquiler` DDL |
