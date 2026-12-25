# PHASE 32 — SUBSCRIPTIONS FORENSIC AUDIT

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** Read-Only Forensic Audit Complete

## 1. Grants (`information_schema.role_table_grants`)
- `postgres`: `SELECT, INSERT, UPDATE, DELETE, REFERENCES, TRIGGER, TRUNCATE`
- `anon`: **None**
- `authenticated`: **None** (missing `SELECT` grant in local baseline)

## 2. RLS Policies (`pg_policies`)
- `Usuarios pueden ver sus propias suscripciones`: `SELECT` to `{public}` `USING (auth.uid() = user_id)`
- `Users can view own subscriptions`: `SELECT` to `{authenticated}` `USING (auth.uid() = user_id)`
- `Service role full access to subscriptions`: `ALL` to `{service_role}` `USING (true) WITH CHECK (true)`
