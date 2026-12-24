# PHASE 33 — LEADERBOARD COMPLETE MIGRATION REVIEW

**File:** `supabase/migrations/20260222_leaderboard_system.sql` (44 lines)  
**Date:** 2026-12-22

- Adds `leaderboard_visibility` (`text NOT NULL DEFAULT 'private' CHECK (...)`) and `modules_completed` (`integer DEFAULT 0`) to `public.profiles`.
- Creates `public.update_modules_completed()` (`SECURITY DEFINER`) and `trigger_update_modules_completed` on `public.progreso_alumno`.
- **Dependencies:** `public.profiles` and `public.progreso_alumno` (both exist in `getxo_sec_test`). Does NOT depend on `tenant_id`.
- **Decision:** **APPROVE FOR OPERATOR AUTHORIZATION** (NOT executed).
