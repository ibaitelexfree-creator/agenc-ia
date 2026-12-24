# PRODUCTION SECURITY DEFINER FUNCTIONS REVIEW

**Target Project:** `xbledhifomblirxurtyv`  
**Date:** 2026-12-24  

## Function Matrix (VERIFIED via Q4, Q9)

| Function | `search_path` Status | Owner | `anon` EXECUTE | `authenticated` EXECUTE | `service_role` EXECUTE | Local Source Reviewed | Risk |
|---|---|---|---|---|---|---|---|
| `add_xp` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** (no `search_path`, `anon` `EXECUTE`) |
| `completar_desafio_diario` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** |
| `es_staff` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** |
| `evaluar_habilidades` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** |
| `handle_new_user` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** |
| `merge_respuestas_autosave` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** |
| `registrar_actividad_alumno` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** |
| `verificar_desbloqueos_dependencias` | `NO_FUNCTION_SETTINGS` | `postgres` | `True` | `True` | `True` | Yes (local migrations) | **POTENTIAL** |
