# 33M22_01 — ORIGINAL MIGRATION FORENSIC REVIEW

**Phase:** 33M-22 (STRICT READ-ONLY)

| Missing Column | Original Migration | Version | Present on `develop`? |
|---|---|---|---|
| `current_streak` | `supabase/migrations/20240101000023_motor_logros_completo.sql` (also `20240101000056_fix_dashboard_crash.sql`) | `20240101000023` / `20240101000056` | Yes |
| `tenant_id` | `supabase/migrations/20250224000000_multitenancy_enforcement.sql` (also `20260222000000_multi_tenancy.sql`) | `20250224000000` / `20260222000000` | Yes |
| `leaderboard_visibility` | `supabase/migrations/20260222_leaderboard_system.sql` | `20260222` | Yes |
| `modules_completed` | `supabase/migrations/20260222_leaderboard_system.sql` | `20260222` | Yes |

- **Were they introduced together?** No. `current_streak` (2024), `tenant_id` (2025/2026), and `leaderboard_visibility` + `modules_completed` (2026) were introduced in separate migrations.
- **Additional objects in `20260222_leaderboard_system.sql`:** `update_modules_completed()` (`SECURITY DEFINER`), `trigger_update_modules_completed` on `progreso_alumno`, and a full-table `UPDATE public.profiles` backfill.
