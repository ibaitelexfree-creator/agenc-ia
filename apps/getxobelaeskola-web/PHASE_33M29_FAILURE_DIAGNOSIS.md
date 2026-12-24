# Phase 33M-29 Failure Diagnosis

## 1. Git Branch/HEAD/Status Exit Code 1 in 33M-28
- **Root Cause**: Piping `git status --short | Select-Object -First 20` in PowerShell closed the pipe early, causing a broken-pipe exit code 1.
- **Verification**: Running `git branch --show-current` (`develop`), `git rev-parse HEAD` (`a2e5abbd4d526eb1f9355a23d545135593c76a76`), and `git status --short` (1333 lines) separately all exited with code **0**.

## 2. Two-Tenant Test Exit Code 1 in 33M-28
- **Root Cause**:
  1. First run failed because `horas_navegacion` uses column `duracion_h` and `embarcacion` (not `duracion_horas` / `tipo_embarcacion`).
  2. Second run failed with `ERROR: permission denied for table horas_navegacion` because `authenticated` had no table-level `SELECT`/`INSERT` grant on `public.horas_navegacion` in `getxo_sec_test`.
- **Resolution**: Added `supabase/migrations/20260404000002_phase33m29_horas_navegacion_grants.sql` (`GRANT SELECT, INSERT ON public.horas_navegacion TO authenticated; REVOKE ALL FROM PUBLIC, anon;`). Re-running the full two-tenant test exited with code **0**.
