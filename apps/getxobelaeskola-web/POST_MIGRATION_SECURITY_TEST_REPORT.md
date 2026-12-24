# POST-MIGRATION SECURITY TEST REPORT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## 1. Execution Status

**NOT EXECUTED (BLOCKED BY PHASE 3 MIGRATION FAILURE)**

Because `supabase start` failed on migration #1 (`20240101000000_fix_missing_cursos.sql`) with `SQLSTATE 42P01: relation "public.niveles_formacion" does not exist` and stopped the local Supabase containers, no migrated local Supabase database exists to run the 13 post-migration security checks against.

## 2. Unexecuted Security Checks

1. RLS enabled on all applicable tables — **NOT RUN**
2. RLS policies and their actual expressions — **NOT RUN**
3. Anonymous access — **NOT RUN**
4. Authenticated user access — **NOT RUN**
5. Tenant isolation — **NOT RUN**
6. Cross-tenant data access — **NOT RUN**
7. Privilege escalation prevention — **NOT RUN**
8. `SECURITY DEFINER` functions — **NOT RUN**
9. Function `search_path` safety — **NOT RUN**
10. `get_leaderboard()` UUID exposure — **NOT RUN**
11. Trigger execution and permissions — **NOT RUN**
12. Storage policies and access — **NOT RUN**
13. Grants to `anon`, `authenticated` and `service_role` — **NOT RUN**
