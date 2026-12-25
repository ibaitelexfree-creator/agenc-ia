# PROFILES AND AUTH BOOTSTRAP ANALYSIS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## Findings

1. **Is `public.profiles` created by Supabase Auth?** **No.** Supabase Auth (GoTrue) creates `auth.users` and `auth.*` tables, never `public.profiles`.
2. **When is `public.profiles` created in `supabase/migrations/`?** Only at `[112] 20260326000000_photo_voting_system.sql` (`CREATE TABLE IF NOT EXISTS public.profiles`).
3. **When is `public.profiles` first referenced?** At `[2] 20240101000002_academia_fase2_progreso.sql:8` (6 foreign keys in migration #3, and 41 total references across migrations `[2]`–`[111]`).
4. **Conclusion:** `public.profiles` was created manually or in an untracked initial schema before `20240101000000`, so any clean-slate database initialization will fail at migration #3 (`20240101000002_academia_fase2_progreso.sql`) even if migration #1 is fixed.
