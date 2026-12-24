# PHASE 05B — CONNECTION FORENSICS (read-only)

Timestamp: 2026-12-20 21:37 +07 | Host: srv1368175

## Scope
Read-only comparison of `/tmp/phase05b-audit.js` (13:55, 2884 B) and `/tmp/phase05b-schema.js` (14:15, 2239 B). No DB connection was made in this mission. No changes made.

## Commands (no secrets involved)
`ls -la /tmp/phase05b-*.js`; `grep -nE "host|port|database|user|password|ssl|PGPASSWORD|require|process.env"` on both files; `grep '"version"' node_modules/pg/package.json`; boolean check of `PGPASSWORD` in a fresh shell.

## Findings
| Check | audit.js | schema.js | Verdict |
|---|---|---|---|
| Host | aws-1-eu-west-1.pooler.supabase.com | same | identical |
| Port / DB | 5432 / postgres | same | identical |
| User | postgres.xbledhifomblirxurtyv | same | identical |
| Password source | process.env.PGPASSWORD | same | identical |
| TLS | ssl rejectUnauthorized:false | same | identical |
| pg version | 8.19.0 (/opt/getxo-sailing/node_modules) | same | identical |

- Neither script hard-codes, clears or overwrites the password.
- `PGPASSWORD` is not set in a fresh VPS shell and no credential is persisted on disk, so the earlier successful session cannot be reproduced without the user.
- The server message `user "postgres"` does NOT prove a wrong client username: the script sends the full pooler username, and Supavisor reports the tenant-stripped name in 28P01 errors. Not used as evidence.
- Since configuration is byte-for-byte equivalent in all connection parameters, the only differing input between the two runs is the runtime value of `PGPASSWORD` (or execution context/`NODE_PATH`). An unset password would fail differently (client-side error), so a non-empty value was sent and rejected in the second run.

## Root cause
Proven: not script differences, endpoint, username or TLS. Most probable (NOT proven): a different/mistyped password value supplied at the second prompt. Cannot be confirmed without a new attempt.

## Status
Connection forensics: PASS (diagnosis of scripts). Root cause of 28P01: UNRESOLVED (probable credential input at run time).

## Changes made: NONE. Protected services untouched.
