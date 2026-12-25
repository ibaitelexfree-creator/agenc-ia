# PHASE 23 — DELIVERABLE H: PHASE 22 RESUMPTION GATE

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

| Requirement | Evidence | Status |
|---|---|---|
| PostgreSQL 15+ available | Docker & WSL2 blocked in sandbox; `psql` not on `PATH` | **BLOCKED** |
| `getxo_sec_test` exists | No PostgreSQL instance running | **BLOCKED** |
| Local-only connection | Ports `5432`, `54322` unoccupied | **NOT TESTED** |
| Database identity verified | No connection available | **BLOCKED** |
| Required roles available | No connection available | **BLOCKED** |
| Required extensions available | No connection available | **BLOCKED** |
| Baseline schema ready | No connection available | **BLOCKED** |
| Synthetic data confirmed | No connection available | **NOT TESTED** |
| Migration execution authorized | Isolated DB not yet provisioned | **BLOCKED** |
| Notion test workspace available | No test workspace/token provided | **BLOCKED** |

Phase 22 **cannot resume** until the operator provisions `getxo_sec_test` outside the sandbox and returns sanitized verification outputs.
