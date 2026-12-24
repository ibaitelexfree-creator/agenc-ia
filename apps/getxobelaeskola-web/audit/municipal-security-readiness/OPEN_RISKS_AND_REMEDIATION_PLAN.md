# OPEN RISKS AND REMEDIATION PLAN — GETXO BELA ESKOLA

## Immediate Actions (Require Explicit User Authorization)
1. **Migrate & Seed Supabase DEVELOP (`wdxdxwwnvaekpttvchpy`)**:
   - Apply `supabase/migrations/` to `wdxdxwwnvaekpttvchpy` so RLS, `prevent_profile_privilege_escalation()`, and `get_leaderboard()` become active.
2. **Execute Mission 10 Phase 2 (Credential Rotation)**:
   - Rotate `CRON_SECRET` -> `STRIPE_WEBHOOK_SECRET` -> `STRIPE_SECRET_KEY` -> `SUPABASE_SERVICE_ROLE_KEY` per `MISSION_10B_CORRECTED_ROTATION_RUNBOOK.md`.
3. **Re-authenticate GitHub CLI & Verify Secrets**:
   - Run `gh auth login` / `gh auth refresh` and verify `TS_OAUTH_CLIENT_ID`, `TS_AUDIENCE`, `VPS_TAILSCALE_HOST`, `VPS_SSH_KEY`, `VPS_APP_DIR`.
4. **Deploy to DEVELOP & Run RT-01..RT-10 / RT-40**:
   - Dispatch `deploy-develop.yml` and execute live runtime verification.

## Estimated Remaining Effort
- **Critical-Path Hours**: ~6–8 hours (DB migration + Secret Rotation + `gh` auth/deploy + RT verification).
- **Total Remaining Engineering Hours**: ~10–14 hours.
