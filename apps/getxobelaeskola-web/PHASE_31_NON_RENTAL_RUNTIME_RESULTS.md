# PHASE 31 — NON-RENTAL RUNTIME RESULTS

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

| Section | Test | Result | Details |
|---|---|---|---|
| 0 | Setup (`auth.users`, `profiles`, `subscriptions`, `cursos`) | **PASS** | Synthetic data created inside `BEGIN ... ROLLBACK` |
| 1.1 | `anon` `SELECT processed_webhook_events` | **PASS** | Denied with SQLSTATE `42501` |
| 1.2 | `anon` `SELECT subscriptions` | **PASS** | Denied with SQLSTATE `42501` |
| 1.3 | `anon` `SELECT stripe_audit_logs` | **PASS** | Denied with SQLSTATE `42501` |
| 1.4 | `anon` `SELECT profiles` | **PASS** | Denied with SQLSTATE `42501` |
| 1.5 | `anon` `INSERT legal_consents` | **PASS** | Denied (`insufficient_privilege`) |
| 1.6 | `anon` `INSERT session_edits` | **PASS** | Denied (`insufficient_privilege`) |
| 1.7 | `anon` privileged RPCs (`add_xp`, `confirm_course_enrollment`, `confirm_rental_booking`) | **PASS** | Blocked (`PASS [1/5]`) |
| 2.1 | `authenticated` `SELECT own subscriptions` | **BLOCKED** | `permission denied for table subscriptions` (no `GRANT SELECT` to `authenticated`) |
| 2.2–5 | Remaining `authenticated`, `instructor`, `admin` tests | **NOT EXECUTED** | Blocked by 2.1 |
| Rental | `confirm_rental_booking` | **BLOCKED** | `BLOCKED — AUTHORITATIVE DDL REQUIRED` |
