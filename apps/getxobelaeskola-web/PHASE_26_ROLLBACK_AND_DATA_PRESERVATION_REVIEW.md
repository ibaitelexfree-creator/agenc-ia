# PHASE 26 — ROLLBACK AND DATA PRESERVATION REVIEW

**Mission:** Phase 26 — Database Initialization Package Audit & Authoritative Rental Schema Acquisition

---

## 1. Review of `docker stop/rm getxo-sec-test`

- **Stopping the container (`docker stop`):** Halts PostgreSQL; does not roll back committed SQL.
- **Removing the container (`docker rm`):** Destroys the container's writable layer and any anonymous volume data, erasing all test evidence.
- **Safer Rollback:**
  1. Wrap test suites (like `mission08_rls_and_rpc_security.sql`) in `BEGIN; ... ROLLBACK;`.
  2. For baseline initialization, use explicit `DROP` statements (`DROP FUNCTION auth.uid()`, `DROP FUNCTION auth.jwt()`, `DROP TABLE auth.users`, `DROP SCHEMA auth, extensions`, `DROP ROLE anon, authenticated, service_role`) or `pg_dump` snapshot before destructive changes, rather than `docker rm` as default rollback.
