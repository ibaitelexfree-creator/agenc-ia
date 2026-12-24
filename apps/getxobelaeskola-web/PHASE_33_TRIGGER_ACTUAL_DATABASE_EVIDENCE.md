# PHASE 33 — TRIGGER ACTUAL DATABASE EVIDENCE

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

- **`public.profiles` columns:** `id`, `nombre`, `apellidos`, `telefono`, `avatar_url`, `rol`, `created_at`, `updated_at`, `xp`, `total_xp`.
- **`tenant_id`:** Absent.
- **`leaderboard_visibility`:** Absent.
- **Trigger:** `trg_prevent_profile_privilege_escalation` (`BEFORE UPDATE ON public.profiles`, enabled `O`) -> `prevent_profile_privilege_escalation()`.
