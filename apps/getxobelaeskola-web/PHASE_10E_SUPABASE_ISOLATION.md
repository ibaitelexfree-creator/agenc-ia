# PHASE 10E — SUPABASE ISOLATION

- **Verdict:** **PASS**
- **Evidence:**
  1. `deploy-develop.yml` explicitly checks `../.env.develop` for `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
  2. `deploy-develop.yml` rejects the production Supabase ref (`xbledhifomblirxurtyv`) and runs `assertValidDevelopSupabaseEnv()` from `src/lib/supabase/env-validation.mjs` before building.
  3. `deploy-develop.yml` refuses to fall back to `../.env.production`, `$PROD_DIR/.env`, or `../.env`.
