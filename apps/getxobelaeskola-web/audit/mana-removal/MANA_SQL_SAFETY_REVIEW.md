# MANA SQL SAFETY REVIEW (HARDENED)

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24

---

## 1. PostgreSQL `DROP TABLE` (`RESTRICT`) Behavior

Without `CASCADE`, PostgreSQL's default `RESTRICT` behavior automatically **rejects** `DROP TABLE` if any of the following catalog-tracked dependencies exist:
- **External Foreign Keys:** Any table outside the 10-table set with a `FOREIGN KEY` referencing one of the 10 tables.
- **Regular Views & Materialized Views:** Any view or materialized view whose query plan (`pg_rewrite`) depends on one of the 10 tables.
- **Tracked SQL Functions / Views:** Any object recorded in `pg_depend` with `refobjid` pointing to one of the 10 tables.

### Dependencies NOT Tracked by PostgreSQL `pg_depend`
- **Dynamic SQL (`EXECUTE '...'`)** or **PL/pgSQL function bodies** that reference table names as strings or unparsed identifiers at creation time (unless `check_function_bodies` / SQL-language inlining recorded them).
- **Mitigation:** Separately audited via `pg_proc.prosrc` regex search in Phase 1, which confirmed **0** `public` functions reference any of the 10 Mana tables.
