# PHASE 23 — DELIVERABLE F: DATABASE BASELINE COMPATIBILITY

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Status:** **BLOCKED** (No live PostgreSQL runtime to validate baseline execution)

---

## 1. Required Baseline Dependencies
Before executing `20260401000000_*`, `20260401000001_*`, `20260402000000_*`, `20260403000000_*`, and `20260403000001_*`:
- **Schemas & Roles:** `auth`, `public`, `anon`, `authenticated`, `service_role`.
- **Extensions:** `pgcrypto`, `pg_net` (or isolated `net.http_post` stub).
- **Tables:** `auth.users`, `public.profiles`, `public.subscriptions`, `public.cursos`, `public.experiencias`, `public.indexing_log`, `public.intentos_evaluacion`, `public.newsletters`, `public.newsletter_subscriptions`.
- **Original migrations:** Preserved unmodified.
