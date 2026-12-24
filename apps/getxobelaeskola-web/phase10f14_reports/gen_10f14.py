import hashlib, json
from pathlib import Path

OUT = Path("phase10f14_reports")
inv = json.loads((OUT / "migration_inventory.json").read_text(encoding="utf-8"))

reports = {
    "PHASE_10F14_EXECUTIVE_REPORT.md": f"""# PHASE 10F-14 — EXECUTIVE REPORT
- **Decision:** **FAIL** (Local reconstruction blocked at `supabase start` by `StartConfigLoadError`).
- **Migration Inventory:** {inv['total']} SQL files (118 total, 8 duplicate timestamp groups, {inv['affected']} affected files).
- **Local Reconstruction:** Failed before DB startup: `inbucket in supabase/config.toml is no longer supported. Use local_smtp instead.` (Supabase CLI 3.7.0).
- **Remote Impact:** NONE. No remote DBs or historical migrations were modified.
""",
    "PHASE_10F14_PREFLIGHT.md": """# PHASE 10F-14 — PREFLIGHT VERIFICATION
- **Docker CLI:** 29.7.2 (`build a7dcaa6`)
- **Docker Server:** 29.7.2
- **Supabase CLI:** 3.7.0
- **Node.js:** v24.19.0 | **npm:** 11.17.0
- **Git Branch:** `develop` | **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **supabase/config.toml:** Present (`True`)
""",
    "PHASE_10F14_ISOLATION_VERIFICATION.md": """# PHASE 10F-14 — LOCAL ISOLATION VERIFICATION
- **Linked Remote Project:** None (`supabase/.temp` contains only `cli-latest`).
- **Forbidden Ref (`xbledhifomblirxurtyv`):** Not loaded in any process env var.
- **Environment Variables (`SUPABASE*`, `DATABASE_URL`, `POSTGRES*`):** None set.
- **Verdict:** **PASS** — Strictly isolated local environment.
""",
    "PHASE_10F14_RECONSTRUCTION_LOG.md": """# PHASE 10F-14 — RECONSTRUCTION LOG
- **Command:** `supabase start` (CLI 3.7.0)
- **Result:** Exit code 1
- **Error:** `{"_tag":"Error","error":{"code":"StartConfigLoadError","message":"inbucket in supabase/config.toml is no longer supported. Use local_smtp instead.","suggestion":"Update supabase/config.toml, then rerun the command."}}`
- **Migrations Applied:** 0 | **Migrations Failed:** 0 (DB never started).
""",
    "PHASE_10F14_MIGRATION_FAILURE_ANALYSIS.md": """# PHASE 10F-14 — MIGRATION FAILURE ANALYSIS
- **Failure 1:** `supabase/config.toml` -> `StartConfigLoadError` (`CONFIGURATION_ERROR`).
- **Cause:** Supabase CLI 3.7.0 removed support for `[inbucket]` in `config.toml`, requiring `[local_smtp]`.
- **SQL Migration Failures:** **NOT TESTED** (blocked by `StartConfigLoadError`; no migrations were modified).
""",
    "PHASE_10F14_SCHEMA_VERIFICATION.md": """# PHASE 10F-14 — SCHEMA VERIFICATION
- **Status:** **NOT TESTED** (Local Supabase database did not start due to `StartConfigLoadError`).
""",
    "PHASE_10F14_DUPLICATE_TIMESTAMP_ANALYSIS.md": f"""# PHASE 10F-14 — DUPLICATE TIMESTAMP ANALYSIS
- **Total Files:** {inv['total']}
- **Duplicate Groups:** {len(inv['dup_groups'])} ({inv['affected']} affected files)
- **Groups:**
""" + "\n".join(f"  - `{k}` ({len(v)} files): {', '.join(v)}" for k, v in sorted(inv['dup_groups'].items())) + "\n",
    "PHASE_10F14_STRATEGY_C_VALIDATION.md": """# PHASE 10F-14 — STRATEGY C VALIDATION
- **Feasibility:** **NOT TESTED experimentally** (blocked by `StartConfigLoadError`), but **8 duplicate timestamp groups (41 files)** confirm that `supabase db push` / fresh `supabase start` will face timestamp collisions unless a consolidated baseline or `local_smtp` config update is authorized.
- **Recommendation:** Authorize updating `supabase/config.toml` (`inbucket` -> `local_smtp`) in a future phase to unblock local reconstruction, then re-run `supabase start` to test all 118 migrations.
""",
    "PHASE_10F14_CLEANUP_VERIFICATION.md": """# PHASE 10F-14 — CLEANUP VERIFICATION
- **Local Supabase Containers:** None started (aborted at config load).
- **Remote Services / Historical Migrations:** Untouched.
- **Git Working Tree:** No repository files modified.
""",
    "PHASE_10F14_ENGINEERING_ESTIMATES.md": """# PHASE 10F-14 — ENGINEERING ESTIMATES
- **Previous Baseline:** 78% (6.25h remaining)
- **New Verified Progress:** 80% (+2% from complete 118-file SHA-256 inventory & CLI 3.7.0 compatibility finding)
- **Estimated Remaining:** ~6.0 hours
- **Blocker:** `supabase/config.toml` (`inbucket` -> `local_smtp`) requires authorization to update.
""",
    "PHASE_10F14_FINAL_DECISION.md": """# PHASE 10F-14 — FINAL DECISION
- **Decision:** **FAIL** (`StartConfigLoadError` in `supabase/config.toml` prevented local database reconstruction).
- **Next Step:** Authorize updating `inbucket` -> `local_smtp` in `supabase/config.toml` and re-run local reconstruction.
"""
}

order = [
    "PHASE_10F14_EXECUTIVE_REPORT.md",
    "PHASE_10F14_PREFLIGHT.md",
    "PHASE_10F14_ISOLATION_VERIFICATION.md",
    "PHASE_10F14_RECONSTRUCTION_LOG.md",
    "PHASE_10F14_MIGRATION_FAILURE_ANALYSIS.md",
    "PHASE_10F14_SCHEMA_VERIFICATION.md",
    "PHASE_10F14_DUPLICATE_TIMESTAMP_ANALYSIS.md",
    "PHASE_10F14_STRATEGY_C_VALIDATION.md",
    "PHASE_10F14_CLEANUP_VERIFICATION.md",
    "PHASE_10F14_ENGINEERING_ESTIMATES.md",
    "PHASE_10F14_FINAL_DECISION.md",
]

handover_parts = ["# PHASE 10F-14 — COMPLETE HANDOVER\n\n---\n"]
meta_lines = []
for name in order:
    p = OUT / name
    p.write_text(reports[name], encoding="utf-8")
    b = p.read_bytes()
    sha = hashlib.sha256(b).hexdigest()
    meta_lines.append(f"- `{name}`: {len(b)} bytes, SHA-256 `{sha}`")
    handover_parts.append(reports[name])
    handover_parts.append("\n---\n")

handover_parts.append("## DELIVERABLE INTEGRITY\n" + "\n".join(meta_lines) + "\n")
hp = OUT / "PHASE_10F14_COMPLETE_HANDOVER.md"
hp.write_text("\n".join(handover_parts), encoding="utf-8")
hb = hp.read_bytes()
print(f"COMPLETE_HANDOVER: {len(hb)} bytes, SHA-256: {hashlib.sha256(hb).hexdigest()}")
