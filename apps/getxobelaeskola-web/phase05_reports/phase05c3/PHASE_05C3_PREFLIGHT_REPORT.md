# PHASE 05C.3 - PRE-FLIGHT REPORT
Timestamp: 2026-12-20 22:10 +07 (pre-flight run 2026-12-20T15:01:47Z)
Mode: READ-ONLY pre-flight (BEGIN READ ONLY). Evidence: phase05_reports/phase05c3/phase05c3-preflight.json

## Completeness
JSON present (root 600 on VPS) with all 16 keys: ts, auth, identity, roles, role_memberships, default_acl, targets_absent, create_privs, gen_random_uuid, event_triggers, other_sessions, blocked_sessions, long_idle_in_tx, locks_on_public, wal_settings, archiver. No query returned an error. Auth: SUCCESSFUL.

## Findings
| Check | Evidence | Verdict |
|---|---|---|
| Identity | db postgres, user postgres, PostgreSQL 17.6 (MAINTAIN privilege exists in PG17) | PASS |
| Targets still absent | to_regclass api_cache = null, weather_history = null | PASS (nothing to collide) |
| Roles | anon, authenticated (NOLOGIN, no BYPASSRLS); service_role (NOLOGIN, BYPASSRLS); postgres (BYPASSRLS, not superuser); authenticator, supabase_admin present | PASS |
| Memberships | postgres is a member of anon, authenticated, service_role, authenticator, supabase_privileged_role, others | NOTE: harmless for the SQL (checks are per target role) but postgres inherits those roles' rights; no effect on REVOKEs |
| Default ACL (schema public, creator postgres) | tables: postgres, anon, authenticated, service_role each get arwdDxtm (a,r,w,d,D,x,t,m = INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN) granted BY postgres | CONFIRMED: new tables would be wide open; the SQL's REVOKE (run by postgres, the grantor) removes them; verification now also checks MAINTAIN (v3) |
| Default ACL creator supabase_admin | applies only to objects created by supabase_admin; our tables are created by postgres | not applicable |
| Privileges | CREATE on schema public: yes; USAGE: yes; CREATE on database: yes | PASS |
| gen_random_uuid | 2 matching functions found (pg_catalog and an extensions-schema copy); unqualified call resolves via search_path ("$user", public, extensions) - pg_catalog is searched first implicitly | PASS |
| Event triggers (8) | graphql_watch_ddl, graphql_watch_drop, issue_graphql_placeholder, issue_pg_cron_access, issue_pg_graphql_access, issue_pg_net_access, pgrst_ddl_watch, pgrst_drop_watch (all enabled) | PASS/NOTE: standard Supabase; pgrst_ddl_watch will make PostgREST reload its schema cache; PostgREST notification is delivered at COMMIT, after the REVOKEs, so anon sees nothing exposed; pg_graphql honours the final privileges |
| Locks / sessions | 0 blocked sessions, 0 idle-in-transaction > 1 min, no locks on public relations; 5 idle client sessions, 2 background extension workers | PASS (no impediment; lock_timeout 5s in the SQL covers surprises) |
| WAL archiving (weak backup indicator) | archive_mode on, archive_command uses wal-g (Supabase managed), wal_level logical; archived_count 3660, failed_count 0, last archived 2026-12-20T13:10:15Z (about 1h52m before the check) | WARNING/INFO: consistent with managed physical backup/PITR, but does NOT prove a usable base backup or restore point |

## Impediments to executing PHASE_05C3_FINAL_v3.sql
Technical: NONE found. SQL syntax itself has still never run against a server (only a real run validates it; the transaction rolls back on any error).
Non-technical blockers: (1) backup/PITR evidence from you is still missing; (2) your explicit approval of v3.

## Result
Pre-flight: PASS. Backup confirmation: NOT CONFIRMED.
