# PHASE 10F-9 — APPLICATION DATABASE DEPENDENCIES

- Application depends on academy tables, progress/evaluation RPCs, rentals, boats, forum, bitacora/GIS, IoT wind, and `storage.buckets` (3 bucket definitions in migrations).
- Recent security remediations (`20260401000000`, `20260401000001`, `20260402000000`) are present in `supabase/migrations/`.
