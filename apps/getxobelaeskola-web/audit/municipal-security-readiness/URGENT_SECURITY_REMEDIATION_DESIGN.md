# URGENT SECURITY REMEDIATION — DESIGN

**Target Project:** `xbledhifomblirxurtyv`  
**Date:** 2026-12-24  

## 1. Least-Privilege RLS Design

### `public.experiencias` (`SEC-01`)
- **RLS:** Enabled (`ALTER TABLE public.experiencias ENABLE ROW LEVEL SECURITY;`).
- **Grants:** `REVOKE ALL ON public.experiencias FROM anon, authenticated; GRANT SELECT ON public.experiencias TO anon, authenticated; GRANT INSERT, UPDATE, DELETE ON public.experiencias TO authenticated;`
- **Policies:**
  - `experiencias_public_read` (`SELECT`, `anon, authenticated`): `USING (activo = true AND visible = true)` — Required by `src/lib/data/experiences.ts` for public catalog display.
  - `experiencias_staff_all` (`ALL`, `authenticated`): `USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol IN ('admin', 'instructor')))` with matching `WITH CHECK` — Restricts writes and inactive/hidden reads to verified staff.

### `public.indexing_log` (`SEC-02`)
- **RLS:** Enabled (`ALTER TABLE public.indexing_log ENABLE ROW LEVEL SECURITY;`).
- **Grants:** `REVOKE ALL ON public.indexing_log FROM anon, authenticated;`
- **Policies:** Zero policies for `anon` or `authenticated`. Only `service_role` (which has `rolbypassrls = True`) can read/write.

### `public.intentos_evaluacion` (`SEC-03`)
- **RLS:** Enabled (`ALTER TABLE public.intentos_evaluacion ENABLE ROW LEVEL SECURITY;`).
- **Grants:** `REVOKE ALL ON public.intentos_evaluacion FROM anon; GRANT SELECT, INSERT, UPDATE ON public.intentos_evaluacion TO authenticated;`
- **Policies:**
  - `Ver intentos propios evaluacion` (`SELECT`, `authenticated`): `USING (auth.uid() = alumno_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol IN ('admin', 'instructor')))`
  - `Crear intentos propios evaluacion` (`INSERT`, `authenticated`): `WITH CHECK (auth.uid() = alumno_id)`
  - `Actualizar intentos propios evaluacion` (`UPDATE`, `authenticated`): `USING (auth.uid() = alumno_id) WITH CHECK (auth.uid() = alumno_id)`

## 2. `SECURITY DEFINER` Functions (`SEC-04`)
- **Ninth `SECURITY DEFINER` Function:** `PRODUCTION_FUNCTIONS_TRIGGERS_EXTENSIONS_AUDIT.md` (Q4/Q9) reports `9` `SECURITY DEFINER` functions in `public`, of which `8` lack `function_settings` (`search_path`). The 9th function was excluded from the 8-function finding because it already has `function_settings` (`search_path`) configured in Production.
- **Hardening for all 8 flagged functions** (`add_xp`, `completar_desafio_diario`, `es_staff`, `evaluar_habilidades`, `handle_new_user`, `merge_respuestas_autosave`, `registrar_actividad_alumno`, `verificar_desbloqueos_dependencias`):
  - `ALTER FUNCTION public.<fn>(<args>) SET search_path = pg_catalog, public;`
  - `REVOKE EXECUTE ON FUNCTION public.<fn>(<args>) FROM PUBLIC, anon;`
  - `GRANT EXECUTE` to `authenticated, service_role` (and `service_role` only for `handle_new_user`, which is an `auth.users` trigger function).
