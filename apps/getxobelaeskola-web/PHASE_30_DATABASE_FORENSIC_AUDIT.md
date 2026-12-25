# PHASE 30 — DATABASE FORENSIC RECONCILIATION

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** Read-Only Forensic Audit Complete

## 1. Migration Reconciliation Table

| Migration | Expected Objects | Actual Objects in `getxo_sec_test` | Execution Status | Required Action |
|---|---|---|---|---|
| `20240101000001_academia_fase1_niveles.sql` | `niveles_formacion`, `cursos` academic cols, `modulos`, `unidades_didacticas`, RLS + policies | None present | **NOT EXECUTED** | Execute after authorization |
| `20240101000002_academia_fase2_progreso.sql` | `progreso_alumno`, `logros`, `logros_alumno`, `certificados`, triggers, RLS | `progreso_alumno` present (RLS enabled) | **PARTIALLY APPLIED** | Execute remaining statements (`logros`, `logros_alumno`, `certificados`, triggers/policies) via idempotent recovery |
| `20240101000030_gamification_xp.sql` | `profiles.xp`, `profiles.total_xp`, `add_xp`, `award_xp_on_completion`, `tr_award_xp`, `award_xp_on_achievement`, `tr_award_xp_achievement` | All except `tr_award_xp_achievement` | **PARTIALLY APPLIED** | Create `tr_award_xp_achievement` after `logros_alumno` exists |
| `mission08_rls_and_rpc_security.sql` | Non-rental RLS & RPC runtime tests | Stopped at `profiles.email` | **BLOCKED** | Run reconciled copy (Option A: omit `profiles.email`) after schema completion |
