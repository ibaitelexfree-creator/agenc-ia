# PHASE 16 — DELIVERABLE D: APPLICATION COMPATIBILITY ANALYSIS

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Verified RPC Callsites in `src/`
| File | Caller Type | RPC / Operation | Compatibility Requirement |
|---|---|---|---|
| `src/components/academy/ActivityTracker.tsx` (L19, 21, 24) | Authenticated Browser Client | `registrar_actividad_alumno` | Must keep `EXECUTE` for `authenticated`, enforcing `auth.uid() = p_alumno_id` |
| `src/app/api/daily-challenge/route.ts` (L79) | Server-side Authenticated | `completar_desafio_diario` | Must keep `EXECUTE` for `authenticated` |
| `src/app/api/evaluation/autosave/route.ts` (L42) | Server-side Authenticated | `merge_respuestas_autosave` | Must keep `EXECUTE` for `authenticated`, enforcing `auth.uid() = p_alumno_id` |
| `src/app/api/peer-review/route.ts` (L166) | Server-side Authenticated | `add_xp` / XP award | Use `service_role` on server or enforce caller ownership |
| `src/app/api/skills/route.ts` (L138) | Server-side Authenticated | `evaluar_habilidades` | Enforce `auth.uid() = p_alumno_id` or `es_staff()` |
| `src/app/api/student/weekly-challenge/route.ts` (L15) & `claim/route.ts` (L16) | Server-side Authenticated | `get_or_create_weekly_challenge` | Keep `authenticated` `EXECUTE` with `auth.uid()` |
