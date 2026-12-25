# PHASE 33 — PROFILES COLUMN LEAST PRIVILEGE

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

- **Columns:** `id`, `nombre`, `apellidos`, `telefono`, `avatar_url`, `rol`, `created_at`, `updated_at`, `xp`, `total_xp`.
- **RLS:** `Users can view own profile` (`FOR SELECT TO authenticated USING (auth.uid() = id)`).
- **Decision (G1):** `GRANT SELECT (id, nombre, apellidos, avatar_url, rol, xp, total_xp) ON public.profiles TO authenticated;` (or `GRANT SELECT ON public.profiles TO authenticated;` with `telefono` restriction) — **APPROVE WITH RESTRICTIONS**.
