import hashlib
from pathlib import Path

SRC = Path("phase05_reports/phase05c2_final/PHASE_05C2_FINAL.sql").read_text(encoding="utf-8")
OUT = Path("phase05_reports/phase05c3"); OUT.mkdir(parents=True, exist_ok=True)

sql = SRC
def rep(old, new):
    global sql
    assert sql.count(old) == 1, old
    sql = sql.replace(old, new)

rep("-- PHASE 05C.2 FINAL SQL - NOT EXECUTED - REQUIRES EXPLICIT USER APPROVAL",
    "-- PHASE 05C.3 FINAL SQL v2 - NOT EXECUTED - REQUIRES EXPLICIT USER APPROVAL\n-- v2: service_role limited to SELECT (only privilege the app needs); postgres keeps full rights for the cron.")
rep("""--    Remove everything from PUBLIC/anon/authenticated, then grant explicitly to postgres and service_role.
REVOKE ALL ON TABLE public.api_cache       FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.weather_history FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.api_cache       TO postgres, service_role;
GRANT ALL ON TABLE public.weather_history TO postgres, service_role;""",
"""--    Remove everything from PUBLIC/anon/authenticated/service_role, then grant the minimum:
--    postgres (cron, table owner): all operations; service_role (Next.js admin client): SELECT only.
REVOKE ALL ON TABLE public.api_cache       FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.weather_history FROM PUBLIC, anon, authenticated, service_role;
GRANT ALL    ON TABLE public.api_cache       TO postgres;
GRANT ALL    ON TABLE public.weather_history TO postgres;
GRANT SELECT ON TABLE public.api_cache       TO service_role;
GRANT SELECT ON TABLE public.weather_history TO service_role;""")
rep("""    FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
      FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] LOOP
        IF has_table_privilege(r, 'public.'||t, p) THEN
          RAISE EXCEPTION '% still has % on %', r, p, t;
        END IF;
      END LOOP;
    END LOOP;
    FOREACH r IN ARRAY ARRAY['postgres','service_role'] LOOP
      FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
        IF NOT has_table_privilege(r, 'public.'||t, p) THEN
          RAISE EXCEPTION '% lacks % on %', r, p, t;
        END IF;
      END LOOP;
    END LOOP;""",
"""    FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
      FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] LOOP
        IF has_table_privilege(r, 'public.'||t, p) THEN
          RAISE EXCEPTION '% still has % on %', r, p, t;
        END IF;
      END LOOP;
    END LOOP;
    -- service_role: SELECT only
    IF NOT has_table_privilege('service_role', 'public.'||t, 'SELECT') THEN
      RAISE EXCEPTION 'service_role lacks SELECT on %', t;
    END IF;
    FOREACH p IN ARRAY ARRAY['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] LOOP
      IF has_table_privilege('service_role', 'public.'||t, p) THEN
        RAISE EXCEPTION 'service_role has unexpected % on %', p, t;
      END IF;
    END LOOP;
    -- postgres: every operation the cron needs
    FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
      IF NOT has_table_privilege('postgres', 'public.'||t, p) THEN
        RAISE EXCEPTION 'postgres lacks % on %', p, t;
      END IF;
    END LOOP;""")
rep("Created: ", "Created: ") if False else None
(OUT / "PHASE_05C3_FINAL_v2.sql").write_text(sql, encoding="utf-8")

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

HDR = "Timestamp: 2026-12-20 22:05 +07\nMode: local analysis + staged read-only pre-flight. NO database connection, NO DDL, NO VPS config change.\n"
R = {}
R["PHASE_05C3_ALERTS_SERIALIZATION_REPORT"] = "# PHASE 05C.3 - euskalmet_alerts SERIALIZATION FIX (LOCAL TESTS)\n" + HDR + """
## Proposed fix (NOT applied to the VPS)
File: phase05_reports/phase05c3/sync-environmental-data.PROPOSED.js (copy). Single-line change, line 51:
  before: ['euskalmet_alerts', alerts]
  after:  ['euskalmet_alerts', JSON.stringify(alerts)]
The proposed file differs from the original copy in exactly one line (test-verified). The VPS script (sha256 30da44ff...d17) is untouched. Note: the local ORIGINAL copy was re-encoded when saved (hash differs); before any deployment the patch must be applied to the VPS file itself, preserving its line endings.

## Local test (node phase05_reports/phase05c3/serialization-test.js, pg 8.19.0 = VPS version)
| Case | Original param sent | Proposed param sent | Result |
|---|---|---|---|
| empty array [] | {} (valid JSON but WRONG type: object) | [] | PASS, proposed correct |
| array of 2 alert objects (with quotes/backslashes) | {"{\\"level\\":...}", ...} (INVALID JSON) | valid JSON array, round-trips identically | PASS |
| plain object (weather_current, sea_state, aemet) | valid JSON object | unchanged | PASS (no change needed) |
- After JSON.parse the proposed value is an Array, so route.ts Array.isArray(alerts) filter keeps working.
- Confirms the Phase 05C.2 hypothesis: original code writes {} for no alerts and an invalid-JSON literal for non-empty alerts (PostgreSQL would reject it with 22P02 on jsonb).
- Limitation: PostgreSQL's own jsonb parser was approximated with JSON.parse; no database contacted, nothing written to Supabase.
- Other parameters: station/numeric values are scalar; weather object and sea_state object serialize correctly.
Deployment (needs your separate authorization): backup the script, apply the one-line change on the VPS, node --check, observe one cron cycle.
Result: PASS (local). Remote deployment: NOT AUTHORIZED.
"""
R["PHASE_05C3_BACKUP_AND_PREFLIGHT_STATUS"] = "# PHASE 05C.3 - BACKUP/PITR CONFIRMATION AND PRE-FLIGHT STATUS\n" + HDR + """
## B. Backup / PITR
I cannot confirm a usable backup. No Supabase dashboard, Management API token or CLI login is available to me, and a dashboard toggle does not prove a restorable backup. SQL-visible signals (wal_level, archive_mode, pg_stat_archiver) are collected by the pre-flight but are WEAK indicators only.
Status: NOT CONFIRMED. Required evidence from you (any ONE):
1. Dashboard > Database > Backups screenshot/text showing a completed daily backup dated within the last 24 h (and, for PITR, the earliest and latest recovery point), AND your confirmation that a restore of that backup is possible on your plan; or
2. A fresh logical dump of the schema and (small) data taken by you, stored outside the VPS.
Because both new tables are brand new and empty, the realistic exposure of this DDL is small (it creates 2 tables and changes privileges only on them), but you asked not to assume.

## A. Pre-flight (read-only) - staged, not yet run
Script /tmp/phase05c3-preflight.js (mode 600, node --check OK on VPS). Queries inside BEGIN READ ONLY: identity; roles (BYPASSRLS flags) and memberships; pg_default_acl; target tables still absent; CREATE privilege on schema public; gen_random_uuid availability; event triggers that could interfere with DDL; other sessions, blocked sessions, idle-in-transaction, locks on public relations; WAL archiver indicators. It needs ONE hidden password prompt that I cannot provide from my terminal (no TTY).
Command to run once in the Hostinger interactive terminal:
  cd /opt/getxo-sailing && NODE_PATH=/opt/getxo-sailing/node_modules node /tmp/phase05c3-preflight.js
Output: /tmp/phase05c3-preflight.json (no credentials).
Status: NOT RUN (waiting for you).
"""
R["PHASE_05C3_GATE_RESULT"] = "# PHASE 05C.3 - GATE RESULT\n" + HDR + """
## Decision: CONDITIONAL PASS - NOT READY TO EXECUTE.

| Item | Status |
|---|---|
| SQL v2 reflects your decisions (service_role SELECT only, postgres full, no public policy, weather_logs/processed_weather_alerts untouched) | PASS |
| Atomicity (single BEGIN/COMMIT, guards + self-verification raise = full rollback, lock/statement timeouts) | PASS (reviewed; the SQL itself has never been run, so syntax is not validated against a server) |
| Idempotence | PASS |
| euskalmet_alerts fix prepared and tested locally | PASS |
| Pre-flight read-only (default ACL, roles, locks) | NOT RUN (needs your one password entry) |
| Backup/PITR usable | NOT CONFIRMED (needs your evidence) |
| DDL executed / script, .env, cron, services changed / migrations | NONE |

Remaining before execution: (1) run the pre-flight once, (2) provide backup evidence, (3) re-review SQL against pre-flight results, (4) your explicit approval of the SQL and, separately, of the one-line script change.
Stopped.
"""
for k, v in R.items():
    (OUT / f"{k}.md").write_text(v, encoding="utf-8")
    write_pdf(v, OUT / f"{k}.pdf")
(OUT / "SHA256SUMS.txt").write_text("\n".join(f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}" for p in sorted(OUT.glob("PHASE_05C3_*"))) + "\n")
print(sql[sql.index("-- 4) Privileges"):sql.index("COMMIT;")])
