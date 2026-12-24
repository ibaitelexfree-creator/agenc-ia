# Phase 33M-30 CI Reproducibility Plan

## Current State
- **Clean-Install Migration Replay**: **NOT VERIFIED**.
- **Existing CI**: `.github/workflows/linux-ci-recovered.yml` runs at the monorepo root (`typecheck`, `lint`, `vitest`, `build`, `playwright`), but does not start an ephemeral Supabase stack or replay `supabase/migrations/`.
- **Why not executed locally**: Creating/deleting databases, containers, or Docker volumes is prohibited in the current local environment.

## Executable CI Plan (Ephemeral Runner Only)
Add a dedicated, non-deploying job (e.g., `supabase-migration-replay` in `.github/workflows/linux-ci-recovered.yml` or `.github/workflows/supabase-ci.yml`) that runs on `ubuntu-latest`:

1. **Setup Supabase CLI**:
   ```yaml
   - uses: supabase/setup-cli@v1
     with:
       version: latest
   ```
2. **Start Ephemeral Local Supabase Stack**:
   ```bash
   cd apps/getxobelaeskola-web
   supabase start --exclude studio,imgproxy,edge-runtime,logflare,vector
   ```
3. **Replay Full Migration Chain from Clean State**:
   ```bash
   supabase db reset --no-seed
   ```
   Assert exit code `0` with no SQL errors.
4. **Verify Schema, Grants, Functions & RLS**:
   Run a `psql` assertion script against the ephemeral local DB (`postgresql://postgres:postgres@127.0.0.1:54332/postgres`) checking:
   - `public.tenants`, `public.get_current_user_tenant_id()`, `public.get_leaderboard(integer)`, `public.prevent_profile_privilege_escalation()` exist.
   - All 18 tables have `relrowsecurity = true`.
   - `horas_navegacion` has `SELECT, INSERT` for `authenticated` and no grants for `PUBLIC` or `anon`.
   - Two-tenant isolation test (Tenant A vs Tenant B `SELECT`/`INSERT` and invalid tenant context returning 0 rows) exits `0`.
5. **Teardown**:
   ```bash
   supabase stop --no-backup
   ```

> **Note**: This workflow must have `permissions: contents: read` and no production/staging secrets.
