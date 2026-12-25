# PHASE 10F-1 — SUPABASE ISOLATION AUDIT

- `src/lib/supabase/env-validation.mjs` enforces fail-closed `NEXT_PUBLIC_APP_URL` and Supabase isolation checks in DEVELOP.
- Operator must confirm `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in DEVELOP `.env` belong to the dedicated DEVELOP Supabase project, not production.
