# PHASE 33 — PROFILES FORENSIC AUDIT

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** Read-Only Forensic Audit Complete

## 1. Grants (`information_schema.role_table_grants`)
- `postgres`: `SELECT, INSERT, UPDATE, DELETE, REFERENCES, TRIGGER, TRUNCATE`
- `anon`: **None**
- `authenticated`: **None**

## 2. RLS Policies & Triggers
- `Perfiles propios`: `SELECT` `USING (auth.uid() = id)`
- `Users can view own profile`: `SELECT` to `{authenticated}` `USING (auth.uid() = id)`
- `Actualizar perfil propio`: `UPDATE` `USING (auth.uid() = id)`
- Trigger `trg_prevent_profile_privilege_escalation`: `BEFORE UPDATE` blocks non-admin modification of `rol`, `tenant_id`, `xp`, `total_xp`.
