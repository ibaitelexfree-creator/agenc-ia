# PHASE 33M-2 — ADMINISTRATOR BYPASS SECURITY AUDIT

**Date:** 2026-12-22

- **Admin Lookup:** `SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol = 'admin')` inside `SECURITY DEFINER` (`postgres` owner).
- **Bypass:** `auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role')`.
- **Decision:** **ACCEPTABLE** (runtime write tests: `NOT EXECUTED — WRITE TEST PROHIBITED`).
