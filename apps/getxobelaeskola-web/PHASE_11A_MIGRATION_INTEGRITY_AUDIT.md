# PHASE 11A — MIGRATION INTEGRITY AUDIT

- **Duplicate Timestamp Prefixes Detected:**
  - `20240101000003_*` (2 files)
  - `20240101000004_*` (2 files)
  - `20240101000032_*` (2 files)
  - `20240523000000_*` (multiple files)
  - `20260219000000_*` (2 files)
  - `20260222000000_*` (4 files)
- **Risk:** Non-unique timestamps and missing base `CREATE TABLE` statements for `servicios_alquiler` / `reservas_alquiler` can cause ordering/bootstrap failures on an empty database.
- **Verdict:** **FAIL / REQUIRES RECONCILIATION** before clean-room PostgreSQL bootstrap.
