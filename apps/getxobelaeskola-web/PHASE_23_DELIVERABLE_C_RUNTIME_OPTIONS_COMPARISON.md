# PHASE 23 — DELIVERABLE C: RUNTIME OPTIONS COMPARISON

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

| Option | Available | PostgreSQL 15+ | Supabase compatibility | Isolation | Operator intervention |
|---|---|---|---|---|---|
| Docker Desktop | CLI installed (blocked in sandbox) | Yes (`postgres:15` image) | High (roles + `pgcrypto` + `pg_net` stub) | High (disposable container) | Required (run outside sandbox) |
| WSL2 | Blocked in sandbox (`Wsl/E_ACCESSDENIED`) | Possible | Medium | Medium | Required |
| Podman | Not on `PATH` | Possible | High | High | Required (install) |
| Native PostgreSQL | Not on `PATH` | Possible | Medium | Low (host-level service) | Required (install) |
| New installation | Requires authorization | Yes | High | High (if containerized) | Required |

---

## Scoring (0.0 – 10.0) for Viable Options

| Criterion | Docker Desktop (`postgres:15` outside sandbox) | Native PostgreSQL (new install) |
|---|---|---|
| Security | 9.5 | 7.0 |
| Compatibility | 8.5 | 8.0 |
| Reproducibility | 9.5 | 6.5 |
| Ease of maintenance | 9.5 | 6.0 |
| Suitability for Phase 22 | 9.5 | 7.0 |

**Recommendation:** **Docker Desktop (`postgres:15`) executed by the operator outside the sandbox** bound to `127.0.0.1:54322`. It minimizes host changes, provides a completely disposable container (`getxo-sec-test`), and avoids modifying Windows permissions or installing new host services.
