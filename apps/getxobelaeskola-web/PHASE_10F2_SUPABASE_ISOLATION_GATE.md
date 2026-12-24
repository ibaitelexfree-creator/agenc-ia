# PHASE 10F-2 — SUPABASE ISOLATION GATE

- **Status:** **CONDITIONAL / NOT VERIFIED**
- `src/lib/supabase/env-validation.mjs` enforces fail-closed `NEXT_PUBLIC_APP_URL` validation in DEVELOP.
- Operator must confirm `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in DEVELOP `.env` belong to the dedicated DEVELOP Supabase project.
