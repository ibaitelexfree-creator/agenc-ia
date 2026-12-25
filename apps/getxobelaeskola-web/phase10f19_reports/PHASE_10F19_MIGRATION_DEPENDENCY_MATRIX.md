# PHASE 10F-19 — MIGRATION DEPENDENCY MATRIX
- **Total Migrations:** 118 | **Unique Tables Created:** 82 | **Forward-Reference Conflicts:** 31
- **Failure 1 (Phase 10F-18):** `20240101000000_fix_missing_cursos.sql` (line 8: `REFERENCES public.niveles_formacion(id)`) -> `niveles_formacion` created in `20240101000001_academia_fase1_niveles.sql` (**Proven ordering defect**).
- **Systemic Blocker:** `public.profiles` is referenced by 23+ migrations starting at `20240101000005_desbloqueo_secuencial.sql`, but only created in `20260326000000_photo_voting_system.sql` (**External prerequisite / pre-existing schema assumption**).
- **Other Defect:** `20240101000046_add_google_event_id.sql` references `sesiones`, created later in `20240101000049_create_sessions.sql` (**Proven ordering defect**).
