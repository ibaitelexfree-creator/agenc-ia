# PHASE 05B - PERMISSIONS AND RLS AUDIT
Timestamp: 2026-12-20 21:50 +07 (audit run 2026-12-20T14:44:36Z)
Mode: READ-ONLY (BEGIN READ ONLY transaction, SELECT only). No secrets included.
Evidence file: phase05_reports/phase05b-oneshot-result.json (copy of /tmp/phase05b-oneshot-result.json, 8981 B, root 600)

## Executive summary
Privileges and RLS on the target tables could not be audited because the tables do not exist. Only role-level facts are available.

## Evidence
- Connected role (postgres via pooler): rolsuper=false, rolbypassrls=true.
- privileges query for the targets: [] ; policies: [] ; RLS/FORCE RLS flags: unavailable (no relation).
- Because the role has BYPASSRLS, RLS policies defined by the repository migration (SELECT-only public policy on weather_history) would NOT block this role's writes. This is inferred from the role flag, not tested (no write test performed).
- CREATE privilege in schema public was not queried in this run. Whether the role could create the tables is NOT VERIFIED (and creation is out of scope).

## Results
Table SELECT/INSERT/UPDATE/DELETE: NOT VERIFIED (no tables). RLS state: NOT VERIFIED. Role bypasses RLS: PASS (fact).
