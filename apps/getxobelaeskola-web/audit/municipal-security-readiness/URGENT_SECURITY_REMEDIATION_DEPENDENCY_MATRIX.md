# URGENT SECURITY REMEDIATION — DEPENDENCY MATRIX

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24  
**Branch:** `develop`

| Table | Read callers | Write callers | Required user roles | Required service processes | Browser direct access? |
|---|---|---|---|---|---|
| `public.experiencias` | `src/lib/data/experiences.ts` (`fetchExperiencias`, `fetchExperienciaBySlug`) | None in `src/` (admin/seed only via `20240101000060_seed_experiencias.sql`) | `anon`, `authenticated` (SELECT `activo = true AND visible = true`); `admin`/`instructor` (ALL) | Seed/admin management | **Yes** (`createClient()` in `experiences.ts` for public catalog) |
| `public.indexing_log` | None in `src/` or `supabase/migrations/` | None in `src/` or `supabase/migrations/` | None (`anon`/`authenticated` denied) | Internal operational/indexing process (`service_role`) | **No** |
| `public.intentos_evaluacion` | `src/app/api/evaluation/{start,autosave,submit,history}/route.ts`, `src/app/api/academy/montessori/route.ts`, `src/app/api/admin/academy/student-logbook/route.ts`, `src/app/api/student/study-planner/route.ts`, `src/app/api/student/study-sessions/route.ts`, `src/components/academy/evaluation/ResultScreen.tsx`, `src/hooks/useSmartNotifications.ts`, `src/lib/academy/recommendations.ts` | `src/app/api/evaluation/{start,autosave,submit}/route.ts` | `authenticated` (owner `auth.uid() = alumno_id` for SELECT/INSERT/UPDATE; `admin`/`instructor` for SELECT) | Triggers (`tr_evaluar_logros_evaluacion`, `tr_weekly_progress_quiz`) | **Yes** (`ResultScreen.tsx`, `useSmartNotifications.ts` read own attempts) |
