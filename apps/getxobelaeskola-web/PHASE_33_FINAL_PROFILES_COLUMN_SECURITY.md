# PHASE 33 — FINAL PROFILES COLUMN SECURITY

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** Read-Only Verification Complete

## 1. Columns (`public.profiles`)
`id` (uuid, PK), `nombre` (text), `apellidos` (text), `telefono` (text), `avatar_url` (text), `rol` (text, default `'alumno'`), `created_at` (timestamptz), `updated_at` (timestamptz), `xp` (integer), `total_xp` (integer).

## 2. RLS Policies
- `Perfiles propios` (`SELECT`, `{public}`, `USING (auth.uid() = id)`)
- `Users can view own profile` (`SELECT`, `{authenticated}`, `USING (auth.uid() = id)`)
- `Actualizar perfil propio` (`UPDATE`, `{public}`, `USING (auth.uid() = id)`)

## 3. Trigger
- `trg_prevent_profile_privilege_escalation` (`BEFORE UPDATE`, enabled) -> `prevent_profile_privilege_escalation()` (`SECURITY DEFINER`, `search_path = 'public', 'pg_temp'`).

## 4. Decision (G1)
`GRANT SELECT ON public.profiles TO authenticated;` — **APPROVE WITH RESTRICTIONS** (or column-level `SELECT (id, nombre, apellidos, avatar_url, rol, xp, total_xp)` if `telefono` is not needed).
