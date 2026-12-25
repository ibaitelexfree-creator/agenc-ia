import hashlib
from pathlib import Path

OUT = Path("phase10f20_reports")
OUT.mkdir(exist_ok=True)

reports = {
    "PHASE_10F20_EXECUTIVE_REPORT.md": """# PHASE 10F-20 — EXECUTIVE REPORT
- **Decision:** **PARTIAL PASS** (Baseline architecture & validation design established, but **no complete local canonical schema dump exists**).
- **Canonical Sources Found:** `supabase/schema.sql` (5,291 B, incomplete), `20260217210508_remote_schema.sql` (0 B, empty), `src/types/supabase.ts` (193 B, stub).
- **Next Requirement:** Obtain a read-only `pg_dump --schema-only` from the live Supabase DB to serve as the canonical baseline.
""",
    "PHASE_10F20_CANONICAL_SCHEMA_SOURCES.md": """# PHASE 10F-20 — CANONICAL SCHEMA SOURCES
| Path | Size | Modified | SHA-256 | Complete? |
|---|---:|---|---|---|
| `supabase/schema.sql` | 5,291 B | 2026-07-31T01:04:28 | `5F6C3EEAE7ADD02D3A563AD66C2159A90407C8C1E5A4D503BE19CEF5A631696E` | **NO** (early partial schema) |
| `supabase/migrations/20260217210508_remote_schema.sql` | 0 B | 2026-07-31T01:04:28 | `E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855` | **NO** (empty) |
| `src/types/supabase.ts` | 193 B | 2026-07-31T01:04:28 | `0DAD82BCDCF962AFB4DBBC643BE36C2B155629B30D772EB34198152B689EC9CD` | **NO** (stub) |
- `develop_schema_only.sql`, `structure.sql`, `database_schema.sql`: **Not found**.
""",
    "PHASE_10F20_SCHEMA_OBJECT_REQUIREMENTS.md": """# PHASE 10F-20 — SCHEMA OBJECT REQUIREMENTS
A valid baseline must reproduce: schemas (`public`), 82+ tables, columns/types/defaults, PKs, FKs, unique/check constraints, indexes, sequences, custom types/enums, functions/triggers, views, RLS enabled/forced state, RLS policies, grants, extensions (`pgcrypto`, `uuid-ossp`, etc.), and storage buckets/policies (distinguishing DB objects from platform-managed `auth`/`storage`/`realtime` internals).
""",
    "PHASE_10F20_BASELINE_ARCHITECTURE.md": """# PHASE 10F-20 — BASELINE ARCHITECTURE
- **Fresh DEVELOP:** Initialize from a single consolidated `supabase/baseline/00000000000000_baseline.sql` (generated via `pg_dump --schema-only`) + seed data, then mark historical migrations as applied in `supabase_migrations.schema_migrations`.
- **Existing DEVELOP & Production:** Continue applying only new forward migrations; historical 118 files remain untouched.
""",
    "PHASE_10F20_VALIDATION_DESIGN.md": """# PHASE 10F-20 — VALIDATION DESIGN
Compare reconstructed local DB against canonical dump on: object counts, table/column definitions, constraints, indexes, function signatures, triggers, RLS enabled state & policies, grants (flagging any unexpected `anon`/`authenticated` `TRUNCATE`/write grants), and extensions.
""",
    "PHASE_10F20_STRATEGY_COMPARISON.md": """# PHASE 10F-20 — STRATEGY COMPARISON
| Architecture | Safety | Compat | Reprod | Maint | Complexity | Risk | Recommendation |
|---|---:|---:|---:|---:|---:|---:|---|
| A. Fix 118 historical files | 3 | 4 | 6 | 4 | 7 | 7 | Reject |
| B. **Separate `supabase/baseline/` + preserve history** | **9** | **9** | **10** | **9** | **4** | **2** | **RECOMMENDED** |
| C. Manual `psql` replay ignoring errors | 2 | 3 | 2 | 2 | 8 | 9 | Reject |
""",
    "PHASE_10F20_GIT_FORENSIC_REPORT.md": """# PHASE 10F-20 — GIT FORENSIC REPORT
- **Branch:** `develop` | **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **config.toml SHA-256:** `E6FE63B97DFB267645F9860DFF1913A271C07A128EEDAD1F0F40F81151CB26E5` (`db.port = 54332`).
- **getxo-sec-test:** Running (`Up 39 hours`), untouched.
""",
    "PHASE_10F20_ENGINEERING_ESTIMATES.md": """# PHASE 10F-20 — ENGINEERING ESTIMATES
- **Updated Progress:** **90%** (baseline architecture & validation design complete)
- **Remaining Estimated Hours:** **~3.5 hours**
""",
    "PHASE_10F20_FINAL_DECISION.md": """# PHASE 10F-20 — FINAL DECISION
- **Decision:** **PARTIAL PASS** — Architecture is established, but no complete local canonical schema dump exists. Next step: authorize a read-only `pg_dump --schema-only` from the live Supabase DB.
"""
}

order = [
    "PHASE_10F20_EXECUTIVE_REPORT.md",
    "PHASE_10F20_CANONICAL_SCHEMA_SOURCES.md",
    "PHASE_10F20_SCHEMA_OBJECT_REQUIREMENTS.md",
    "PHASE_10F20_BASELINE_ARCHITECTURE.md",
    "PHASE_10F20_VALIDATION_DESIGN.md",
    "PHASE_10F20_STRATEGY_COMPARISON.md",
    "PHASE_10F20_GIT_FORENSIC_REPORT.md",
    "PHASE_10F20_ENGINEERING_ESTIMATES.md",
    "PHASE_10F20_FINAL_DECISION.md",
]

parts = ["# PHASE 10F-20 — COMPLETE HANDOVER\n\n---\n"]
meta = []
for name in order:
    p = OUT / name
    p.write_text(reports[name], encoding="utf-8")
    b = p.read_bytes()
    meta.append(f"- `{name}`: {len(b)} bytes, SHA-256 `{hashlib.sha256(b).hexdigest()}`")
    parts.append(reports[name])
    parts.append("\n---\n")

parts.append("## DELIVERABLE INTEGRITY\n" + "\n".join(meta) + "\n")
hp = OUT / "PHASE_10F20_COMPLETE_HANDOVER.md"
hp.write_text("\n".join(parts), encoding="utf-8")
hb = hp.read_bytes()
print(f"COMPLETE_HANDOVER: {len(hb)} bytes, SHA-256: {hashlib.sha256(hb).hexdigest()}")
