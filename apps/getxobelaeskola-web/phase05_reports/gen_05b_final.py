import hashlib, datetime
from pathlib import Path

OUT = Path("phase05_reports/phase05b_final"); OUT.mkdir(parents=True, exist_ok=True)
NOW = "2026-12-20 21:50 +07 (audit run 2026-12-20T14:44:36Z)"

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

HDR = "Timestamp: " + NOW + "\nMode: READ-ONLY (BEGIN READ ONLY transaction, SELECT only). No secrets included.\nEvidence file: phase05_reports/phase05b-oneshot-result.json (copy of /tmp/phase05b-oneshot-result.json, 8981 B, root 600)\n"

R = {}
R["PHASE_05B_CONNECTION_FORENSICS"] = """# PHASE 05B - CONNECTION FORENSICS
""" + HDR + """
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
"""
R["PHASE_05B_LIVE_SCHEMA_DISCOVERY"] = """# PHASE 05B - LIVE SCHEMA DISCOVERY
""" + HDR + """
## Executive summary
Neither public.api_cache nor public.weather_history exists in ANY schema of the live database.

## Evidence
- Schemas: auth, extensions, graphql, graphql_public, net, public, realtime, storage, supabase_functions, supabase_migrations, vault.
- pg_class search for relname IN ('api_cache','weather_history') across all schemas: 0 rows (targets = []).
- columns, constraints, indexes, privileges, policies for those names: all empty (nothing to describe).
- Application tables in public (56): actividades, audit_logs, blog_posts, bonos_usuario, branch_prices, branches, categorias, certificados, cursos, desafios_diarios, ediciones_curso, embarcaciones, evaluaciones, experiencias, financial_edits, habilidades, habilidades_alumno, horas_navegacion, indexing_log, inscripciones, instructores, intentos_desafios, intentos_evaluacion, legal_consents, logros, logros_alumno, mantenimiento_logs, marketing_campaigns, marketing_history, modulos, movimientos_bono, newsletter_subscriptions, newsletters, niveles_formacion, order_items, orders, post_translations, posts, preguntas, processed_weather_alerts, product_translations, products, profiles, progreso_alumno, reservas_alquiler, reviews, servicios_alquiler, sesion_asistentes, sesiones, stripe_events_log, tenants, tipos_bono, unidades_didacticas, user_weekly_challenge_progress, weather_logs, weekly_challenge_templates, weekly_challenges.
- Weather-related tables that DO exist: public.weather_logs, public.processed_weather_alerts. Their columns were not inspected in this run; they must NOT be assumed to be renamed versions of the target tables.
- Row counts and cache keys: not applicable (no tables). The script's count/key/duplicate probes were correctly skipped.

## Queries
schemas (information_schema.schemata), appTables (information_schema.tables excl. system schemas), targets (pg_class JOIN pg_namespace), columns, constraints (pg_constraint), indexes (pg_indexes).

## Results
api_cache exists: FAIL (absent). weather_history exists: FAIL (absent). Matches repository migration state: FAIL.
"""
R["PHASE_05B_PERMISSIONS_AND_RLS_AUDIT"] = """# PHASE 05B - PERMISSIONS AND RLS AUDIT
""" + HDR + """
## Executive summary
Privileges and RLS on the target tables could not be audited because the tables do not exist. Only role-level facts are available.

## Evidence
- Connected role (postgres via pooler): rolsuper=false, rolbypassrls=true.
- privileges query for the targets: [] ; policies: [] ; RLS/FORCE RLS flags: unavailable (no relation).
- Because the role has BYPASSRLS, RLS policies defined by the repository migration (SELECT-only public policy on weather_history) would NOT block this role's writes. This is inferred from the role flag, not tested (no write test performed).
- CREATE privilege in schema public was not queried in this run. Whether the role could create the tables is NOT VERIFIED (and creation is out of scope).

## Results
Table SELECT/INSERT/UPDATE/DELETE: NOT VERIFIED (no tables). RLS state: NOT VERIFIED. Role bypasses RLS: PASS (fact).
"""
R["PHASE_05B_DATA_INTEGRITY_AUDIT"] = """# PHASE 05B - DATA INTEGRITY AUDIT
""" + HDR + """
## Executive summary
There is no existing environmental data in the target tables (they do not exist), so there is nothing to lose or duplicate today. Design risks remain for after the tables are created.

## Evidence
- Row counts, cache-key presence, duplicate groups: not applicable (no tables).
- Repository migration 20260218203000 defines weather_history with UUID primary key and NO unique constraint on (station, timestamp); an index on timestamp only. The script uses plain INSERT with timestamp NOW(), so every 5-minute run adds a row: duplicates by station+timestamp are not prevented, but exact equality is unlikely because NOW() differs each run. Growth is about 288 rows/day.
- api_cache has no definition anywhere in the repository; the script requires a UNIQUE or PRIMARY KEY on key for ON CONFLICT (key), plus columns key, data (json/jsonb), updated_at. Exact structure must be defined and approved; it must not be guessed.
- Migration state: latest remote migrations 20260315170001, 20260315170000, 20260315153235, 20260217210508, then 20240101000058... Version 20260218203000 is absent from the descending list although versions on both sides of it are present, so that migration was not applied remotely.

## Results
Existing data at risk: PASS (none). Duplicate protection on weather_history: WARNING (none by design). api_cache uniqueness: FAIL (table missing).
"""
R["PHASE_05B_ROOT_CAUSE_ANALYSIS"] = """# PHASE 05B - ROOT CAUSE ANALYSIS
""" + HDR + """
## Chain of causes (evidence-based)
1. Original failure ECONNREFUSED 127.0.0.1:5432: DATABASE_URL missing in /opt/getxo-sailing/.env, so pg defaulted to localhost (Phase 04).
2. Intended DB is Supabase Cloud project xbledhifomblirxurtyv: authentication verified in this run.
3. Even with a correct DATABASE_URL the script would fail: relation "public.api_cache" does not exist (matches the earlier 42P01 report), and weather_history does not exist either.
4. Why weather_history is missing: migration 20260218203000_weather_history.sql was never applied to the remote project (absent from schema_migrations; repo has it). Classification: MIGRATION NOT APPLIED.
5. Why api_cache is missing: no repository migration creates it and no remote object exists. Classification: NEVER DEFINED in the repo / created only in some other (possibly older or different) environment. Origin unverified.
6. Not the cause: wrong schema (searched all schemas), renamed tables (none by name; weather_logs exists but is unverified as equivalent), wrong database (identity confirmed), Jules cleanup (no dependency).

## Earlier 28P01
Same script parameters as the successful run; most probable cause is a different password entered at that prompt. Unproven.

## Results
Root cause of ECONNREFUSED: PASS (proven). Root cause of missing tables: PASS for weather_history (migration not applied); WARNING for api_cache (origin unknown).
"""
R["PHASE_05B_GATE_RESULT"] = """# PHASE 05B - GATE RESULT
""" + HDR + """
## Decision: CONDITIONAL PASS for the audit (complete, evidence obtained) / FAIL for readiness to connect the cron.

Technical verdict: it is NOT safe to add DATABASE_URL to /opt/getxo-sailing/.env yet. The cron would swap ECONNREFUSED for 42P01 on every run, and the first query would fail (a failed INSERT in the script does not corrupt data, but sync stays broken and logs keep growing).

| Check | Verdict |
|---|---|
| Authentication / DB identity | PASS |
| api_cache exists | FAIL |
| weather_history exists | FAIL |
| Columns/constraints/indexes | NOT VERIFIED (no tables) |
| Privileges / RLS | NOT VERIFIED (role bypasses RLS) |
| Duplicate protection | WARNING (design) |
| TLS certificate validation | WARNING (rejectUnauthorized:false, not validated) |
| Changes to VPS/DB | NONE |

## Blockers for Phase 05C
1. Tables api_cache and weather_history must exist remotely. This needs an explicit, separately authorized DDL change to the production Supabase DB, with api_cache structure approved by the owner (columns key text unique/PK, data jsonb, updated_at timestamptz inferred from the script).
2. Decide whether weather_logs / processed_weather_alerts are related and should be used instead (requires inspecting their columns, not done here).
3. Decide on TLS: validate with Supabase CA instead of rejectUnauthorized:false (script change, separate authorization).
4. Add a unique/dedup rule for weather_history only if the owner defines one.
"""
R["PHASE_05B_MASTER_HANDOVER"] = None

order = ["PHASE_05B_CONNECTION_FORENSICS","PHASE_05B_LIVE_SCHEMA_DISCOVERY","PHASE_05B_PERMISSIONS_AND_RLS_AUDIT","PHASE_05B_DATA_INTEGRITY_AUDIT","PHASE_05B_ROOT_CAUSE_ANALYSIS","PHASE_05B_GATE_RESULT"]
master = "# PHASE 05B - MASTER HANDOVER\n" + HDR + """
## Executive summary
Authentication to Supabase (project ref xbledhifomblirxurtyv, PostgreSQL 17.6) succeeded. The live database contains neither public.api_cache nor public.weather_history. Connecting the cron now would only change the error from ECONNREFUSED to 42P01. Decision: audit CONDITIONAL PASS; cron connection NOT safe yet.

## Scope and safety
Read-only. Changes made: NONE (only staged /tmp/phase05b-oneshot.js and its result file in /tmp on the VPS). .env, .env.local, sync script, cron, n8n, Evolution API, Qdrant, Traefik, production, DEVELOP and staging were not touched. No secrets in reports.

## Next steps for Phase 05C (needs explicit authorization)
1. Inspect columns of weather_logs and processed_weather_alerts (read-only) to rule out equivalents.
2. Author and review SQL for api_cache and weather_history; apply to Supabase only with your approval and a backup/snapshot plan.
3. Only then add DATABASE_URL to /opt/getxo-sailing/.env (with root-only backup) and let the cron run once.
Estimated remaining: ~2-4 engineering hours. Phase 05 progress: about 45% (root cause and DB identified; schema and config recovery pending).

---
"""
for k in order:
    master += "\n" + R[k] + "\n---\n"
R["PHASE_05B_MASTER_HANDOVER"] = master

sums = []
for k, v in R.items():
    (OUT / f"{k}.md").write_text(v, encoding="utf-8")
    write_pdf(v, OUT / f"{k}.pdf")
for p in sorted(OUT.glob("PHASE_05B_*")):
    sums.append(f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}")
(OUT / "SHA256SUMS.txt").write_text("\n".join(sums) + "\n")
print("\n".join(sums))
