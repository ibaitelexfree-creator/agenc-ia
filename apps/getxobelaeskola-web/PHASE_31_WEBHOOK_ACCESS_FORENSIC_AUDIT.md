# PHASE 31 — WEBHOOK ACCESS FORENSIC AUDIT (`public.processed_webhook_events`)

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** Read-Only Forensic Audit Complete

## 1. Findings
1. **Table & RLS:** `public.processed_webhook_events` exists with `rowsecurity = true`.
2. **Grants (`information_schema.role_table_grants`):** Only `postgres` holds `SELECT, INSERT, UPDATE, DELETE, REFERENCES, TRIGGER, TRUNCATE`. Neither `anon` nor `authenticated` holds any table-level grant.
3. **Policies (`pg_policies`):** `Service role full access to processed_webhook_events` (`FOR ALL TO service_role USING (true) WITH CHECK (true)`).
4. **Classification:** **A. Correct security behavior** (and **C. Test harness error** in `mission08_rls_and_rpc_security.sql`, which expected 0 rows instead of catching SQLSTATE `42501` `insufficient_privilege`).
