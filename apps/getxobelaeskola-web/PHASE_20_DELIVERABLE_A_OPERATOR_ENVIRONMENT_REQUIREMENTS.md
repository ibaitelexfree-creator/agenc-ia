# PHASE 20 — DELIVERABLE A: OPERATOR ENVIRONMENT REQUIREMENTS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch / HEAD:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Date:** 2026-12-20

---

## 1. Required Isolated PostgreSQL Specification
- **Engine:** PostgreSQL 15 or newer (disposable instance).
- **Isolation:** No production connectivity, no public network exposure, no production credentials, synthetic data only.
- **Capabilities:** SQL migration execution, role creation (`anon`, `authenticated`, `service_role`), RLS testing, concurrent transaction testing, and clean reset/teardown.
- **Extensions:** `pgcrypto` (for `hmac`, `gen_random_uuid`) and `pg_net` (for trigger HTTP dispatch testing).
- **Current Availability:** No authorized PostgreSQL environment is accessible from the Windows sandbox (`npipe:////./pipe/docker_engine` permission denied; no `psql`/`supabase` on `PATH`).
