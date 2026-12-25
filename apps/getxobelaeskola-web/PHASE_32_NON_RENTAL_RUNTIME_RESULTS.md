# PHASE 32 — NON-RENTAL RUNTIME RESULTS

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

| Section | Test | Result | Details |
|---|---|---|---|
| 0 | Setup | **PASS** | Synthetic data inside `BEGIN ... ROLLBACK` |
| 1.1–1.7 | `anon` access & RPCs | **PASS** | `PASS [1/5]` |
| 2.1 | `authenticated` `SELECT own subscriptions` & isolation | **PASS** | Own row visible, User B hidden |
| 2.2 | `authenticated` `SELECT own profile` | **BLOCKED** | `permission denied for table profiles` (missing `GRANT SELECT` to `authenticated` on `profiles`) |
| 2.3–5 | Remaining `authenticated`, `instructor`, `admin` tests | **NOT EXECUTED** | Blocked by 2.2 |
| Rental | `confirm_rental_booking` | **BLOCKED** | `BLOCKED — AUTHORITATIVE DDL REQUIRED` |
