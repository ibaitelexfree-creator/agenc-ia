# PHASE 05B - CONNECTION FORENSICS
Timestamp: 2026-12-20 21:50 +07 (audit run 2026-12-20T14:44:36Z)
Mode: READ-ONLY (BEGIN READ ONLY transaction, SELECT only). No secrets included.
Evidence file: phase05_reports/phase05b-oneshot-result.json (copy of /tmp/phase05b-oneshot-result.json, 8981 B, root 600)

## Executive summary
Authentication succeeded in the one-shot run. Connection facts come from the live server, not from assumptions.

## Evidence
- auth: AUTHENTICATION SUCCESSFUL
- current_database(): postgres | current_user: postgres | current_schema(): public
- search_path: "$user", public, extensions
- Server: PostgreSQL 17.6 on aarch64-unknown-linux-gnu
- Client used host aws-1-eu-west-1.pooler.supabase.com:5432, user postgres.xbledhifomblirxurtyv, TLS with rejectUnauthorized:false (encrypted, certificate chain NOT validated).
- Role flags: rolbypassrls=true, rolsuper=false.

## Diagnosis of the earlier 28P01
- The audit and schema scripts had identical host/port/db/user/TLS/password source (see earlier forensics).
- This run used the same parameters and succeeded. The pooler reports current_user as "postgres" (tenant suffix stripped), which confirms the earlier error text user "postgres" was NOT evidence of a wrong username.
- Therefore the earlier 28P01 is consistent with a different password value typed at that prompt. Not provable retroactively. Verdict: WARNING (probable, unproven).
- The project ref in the pooler username matches the intended project (the server accepted tenant xbledhifomblirxurtyv). Whether this is the very project behind https://xbledhifomblirxurtyv.supabase.co used by prod/DEV is supported by the matching ref, not by a separate DB-side check.

## Queries
identity: SELECT current_database(), current_user, current_schema(), current_setting('search_path'), version()
rolemeta: SELECT rolname, rolbypassrls, rolsuper FROM pg_roles WHERE rolname=current_user

## Results
Authentication: PASS. TLS certificate validation: NOT VERIFIED (disabled). Earlier 28P01 root cause: WARNING.
