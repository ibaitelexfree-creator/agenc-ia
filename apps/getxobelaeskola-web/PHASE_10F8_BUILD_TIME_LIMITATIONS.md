# PHASE 10F-8 — SUPABASE SECURITY & BUILD LIMITATIONS

- `NEXT_PUBLIC_*` variables are embedded at Docker build time; `docker compose build` must run with DEVELOP `.env` present so client bundles do not embed production URLs/keys.
