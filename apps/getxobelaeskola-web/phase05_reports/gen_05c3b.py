import hashlib
from pathlib import Path

OUT = Path("phase05_reports/phase05c3")
sql = (OUT / "PHASE_05C3_FINAL_v2.sql").read_text(encoding="utf-8")

def rep(old, new, n=1):
    global sql
    assert sql.count(old) == n, (old, sql.count(old))
    sql = sql.replace(old, new)

rep("-- PHASE 05C.3 FINAL SQL v2 - NOT EXECUTED", "-- PHASE 05C.3 FINAL SQL v3 - NOT EXECUTED")
rep("-- v2: service_role limited", "-- v3 = v2 + PostgreSQL 17 MAINTAIN privilege added to the post-checks (pre-flight showed default ACLs include 'm').\n-- v2: service_role limited")
rep("ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] LOOP", "ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP")
rep("ARRAY['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] LOOP", "ARRAY['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP")
(OUT / "PHASE_05C3_FINAL_v3.sql").write_text(sql, encoding="utf-8")

def write_pdf(md, path):
    lines = []
    for raw in md.splitlines():
        raw = raw.encode("latin-1", "replace").decode("latin-1")
        while len(raw) > 90: lines.append(raw[:90]); raw = raw[90:]
        lines.append(raw)
    pages = [lines[i:i+55] for i in range(0, max(1, len(lines)), 55)]
    objs = [b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
            f"2 0 obj << /Type /Pages /Kids [{' '.join(f'{4+i*2} 0 R' for i in range(len(pages)))}] /Count {len(pages)} >> endobj\n".encode(),
            b"3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj\n"]
    for i, pl in enumerate(pages):
        pid, cid = 4+i*2, 5+i*2
        s = ["BT /F1 9 Tf 40 760 Td 13 TL"] + ["(%s) Tj T*" % l.replace("\\","\\\\").replace("(","\\(").replace(")","\\)") for l in pl] + ["ET"]
        st = "\n".join(s).encode("latin-1")
        objs.append(f"{pid} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents {cid} 0 R >> endobj\n".encode())
        objs.append(f"{cid} 0 obj << /Length {len(st)} >> stream\n".encode() + st + b"\nendstream endobj\n")
    pdf = bytearray(b"%PDF-1.4\n"); offs = []
    for o in objs: offs.append(len(pdf)); pdf.extend(o)
    x = len(pdf)
    pdf.extend(f"xref\n0 {len(objs)+1}\n0000000000 65535 f \n".encode())
    for o in offs: pdf.extend(f"{o:010d} 00000 n \n".encode())
    pdf.extend(f"trailer << /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{x}\n%%EOF\n".encode())
    path.write_bytes(pdf)

HDR = "Timestamp: 2026-12-20 22:10 +07 (pre-flight run 2026-12-20T15:01:47Z)\nMode: READ-ONLY pre-flight (BEGIN READ ONLY). Evidence: phase05_reports/phase05c3/phase05c3-preflight.json\n"
R = {}
R["PHASE_05C3_PREFLIGHT_REPORT"] = "# PHASE 05C.3 - PRE-FLIGHT REPORT\n" + HDR + """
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
"""
R["PHASE_05C3_GATE_RESULT_UPDATED"] = "# PHASE 05C.3 - GATE RESULT (UPDATED AFTER PRE-FLIGHT)\n" + HDR + """
## Decision: CONDITIONAL PASS - technically ready; waiting for backup evidence and your explicit approval.

| Item | Status |
|---|---|
| Pre-flight executed, JSON complete | PASS |
| Tables absent / roles / privileges / locks / event triggers | PASS |
| Default privileges confirmed (arwdDxtm to anon/authenticated/service_role by postgres) | CONFIRMED - mitigated by REVOKE in the SQL |
| SQL updated to v3 (adds MAINTAIN to post-checks; otherwise = v2: postgres all, service_role SELECT only, no policies, atomic, idempotent) | PASS |
| Backup/PITR usable | NOT CONFIRMED (wal-g archiving active, 0 failures: indicator only) |
| euskalmet_alerts script fix | prepared and tested locally; NOT deployed (needs separate authorization) |
| Changes to Supabase/VPS config/script/.env/cron/services | NONE |

## To proceed you must provide
1. Backup evidence (completed backup in last 24 h or PITR recovery range, plus confirmation a restore is possible on your plan; or your own logical dump stored off the VPS).
2. Explicit approval of PHASE_05C3_FINAL_v3.sql.
Then the plan is: stage a runner that executes the file in one transaction, you launch it once with the hidden prompt, I verify read-only. Stopped.
"""
for k, v in R.items():
    (OUT / f"{k}.md").write_text(v, encoding="utf-8")
    write_pdf(v, OUT / f"{k}.pdf")
(OUT / "SHA256SUMS.txt").write_text("\n".join(f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}" for p in sorted(OUT.glob("PHASE_05C3_*"))) + "\n")
print("ok")
