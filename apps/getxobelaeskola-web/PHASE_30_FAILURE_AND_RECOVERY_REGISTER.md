# PHASE 30 — FAILURE AND RECOVERY REGISTER

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

| ID | File / Stage | Error | Root Cause | Next Action |
|---|---|---|---|---|
| `ERR-30-01` | `mission08` Setup (`cursos`) | `null value in column "nombre_eu"` / `"duracion_h"` | `cursos` requires `slug`, `nombre_eu`, `duracion_h` | Provided in reconciled copy |
| `ERR-30-02` | `mission08` Test 1.1 (`anon`) | `permission denied for table processed_webhook_events` | `anon` has no `SELECT` grant (stronger than RLS) | Wrap `anon` `SELECT` checks in `EXCEPTION WHEN insufficient_privilege` in reconciled test |
