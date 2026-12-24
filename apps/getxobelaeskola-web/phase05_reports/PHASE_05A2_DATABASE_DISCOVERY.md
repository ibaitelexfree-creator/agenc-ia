# PHASE 05A.2 — SUPABASE POSTGRESQL CONNECTION DISCOVERY

## 1. Architecture Discovery
Getxo Bela Eskola uses **Remote Supabase Cloud** (Option B):
- **Production (`getxo-web`)**: `NEXT_PUBLIC_SUPABASE_URL=https://xbledhifomblirxurtyv.supabase.co`
- **DEVELOP (`getxo-web-develop`)**: `NEXT_PUBLIC_SUPABASE_URL=https://xbledhifomblirxurtyv.supabase.co`
- Both Production and DEVELOP share the same Supabase Cloud project (`xbledhifomblirxurtyv`) and connect via Supabase REST/JS APIs, not direct PostgreSQL (`pg`).

## 2. Secret Discovery
Inspected `getxo-web`, `getxo-web-develop`, `getxo-web-staging`, `/opt/getxo-sailing/.env*`, `/opt/getxo-production/`, and `/opt/getxo-staging/`:
- **No `DATABASE_URL`, `POSTGRES_URL`, `SUPABASE_DB_URL`, or `POSTGRES_PASSWORD` is stored on the VPS** for project `xbledhifomblirxurtyv`.
- `/opt/getxo-sailing/.env` has `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3000` (a local placeholder) and no `DATABASE_URL`.

## 3. Unresolved Questions & Recommended Next Action
- **Unresolved:** The Supabase PostgreSQL database password (and preferred pooler/direct host) for project `xbledhifomblirxurtyv` is not present on the VPS.
- **Recommended Action:** Provide the authentic Supabase PostgreSQL `DATABASE_URL` from the Supabase Dashboard (Project `xbledhifomblirxurtyv` -> Settings -> Database -> Connection string) to proceed with Phase 05B/05C.

## 4. Acceptance Decision
**PARTIALLY IDENTIFIED — USER INPUT REQUIRED.**
