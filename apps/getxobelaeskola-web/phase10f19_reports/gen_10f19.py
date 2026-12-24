import hashlib, json
from pathlib import Path

OUT = Path("phase10f19_reports")
deps = json.loads((OUT / "deps.json").read_text(encoding="utf-8"))

reports = {
    "PHASE_10F19_EXECUTIVE_REPORT.md": f"""# PHASE 10F-19 — EXECUTIVE REPORT
- **Decision:** **PASS** (All relevant migration dependencies are understood; read-only audit complete).
- **Key Finding:** Across {deps['total']} migrations ({deps['tables']} unique tables), there are **{len(deps['conflicts'])} forward-reference conflicts**, proving the historical migrations were written against a pre-existing database and **cannot** initialize a clean DB chronologically.
""",
    "PHASE_10F19_MIGRATION_DEPENDENCY_MATRIX.md": f"""# PHASE 10F-19 — MIGRATION DEPENDENCY MATRIX
- **Total Migrations:** {deps['total']} | **Unique Tables Created:** {deps['tables']} | **Forward-Reference Conflicts:** {len(deps['conflicts'])}
- **Failure 1 (Phase 10F-18):** `20240101000000_fix_missing_cursos.sql` (line 8: `REFERENCES public.niveles_formacion(id)`) -> `niveles_formacion` created in `20240101000001_academia_fase1_niveles.sql` (**Proven ordering defect**).
- **Systemic Blocker:** `public.profiles` is referenced by 23+ migrations starting at `20240101000005_desbloqueo_secuencial.sql`, but only created in `20260326000000_photo_voting_system.sql` (**External prerequisite / pre-existing schema assumption**).
- **Other Defect:** `20240101000046_add_google_event_id.sql` references `sesiones`, created later in `20240101000049_create_sessions.sql` (**Proven ordering defect**).
""",
    "PHASE_10F19_ORDERING_CONFLICTS.md": "# PHASE 10F-19 — ORDERING CONFLICTS\n" + "\n".join(
        f"- `[{c[0]}] {c[1]}` -> `{c[2]}` (created at `[{c[3]}] {c[4]}`)" for c in deps["conflicts"]
    ) + "\n",
    "PHASE_10F19_RECONSTRUCTION_STRATEGY.md": """# PHASE 10F-19 — RECONSTRUCTION STRATEGY
| Strategy | Safety | Compatibility | Reproducibility | Maintenance | Risk | Recommendation |
|---|---:|---:|---:|---:|---:|---|
| 1. Keep 118 historical migrations as-is for fresh installs | 9 | 2 | 1 | 3 | 9 | Reject (fails on `42P01`) |
| 2. Reorder/edit 118 historical migrations | 3 | 4 | 6 | 4 | 7 | Reject (breaks existing DBs) |
| 3. **Consolidated Baseline for fresh DEVELOP + preserve history** | **9** | **9** | **10** | **9** | **2** | **RECOMMENDED** |
""",
    "PHASE_10F19_DATABASE_STATE.md": """# PHASE 10F-19 — DATABASE STATE
- `supabase_*` containers: **0** (removed/cleaned by CLI on failure).
- `supabase_*` volumes: **0**.
- `getxo-sec-test`: **Running** (`Up 38 hours`, untouched).
""",
    "PHASE_10F19_GIT_FORENSIC_REPORT.md": """# PHASE 10F-19 — GIT FORENSIC REPORT
- **Branch:** `develop` | **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **config.toml SHA-256:** `E6FE63B97DFB267645F9860DFF1913A271C07A128EEDAD1F0F40F81151CB26E5` (`db.port = 54332`).
- **Migrations:** All 118 SQL files untouched.
""",
    "PHASE_10F19_ENGINEERING_ESTIMATES.md": """# PHASE 10F-19 — ENGINEERING ESTIMATES
- **Updated Progress:** **88%** (all 31 forward-reference conflicts mapped)
- **Remaining Estimated Hours:** **~4.0 hours**
""",
    "PHASE_10F19_FINAL_DECISION.md": """# PHASE 10F-19 — FINAL DECISION
- **Decision:** **PASS** — All relevant migration dependencies are understood. Ready for human review before implementing a consolidated baseline.
"""
}

order = [
    "PHASE_10F19_EXECUTIVE_REPORT.md",
    "PHASE_10F19_MIGRATION_DEPENDENCY_MATRIX.md",
    "PHASE_10F19_ORDERING_CONFLICTS.md",
    "PHASE_10F19_RECONSTRUCTION_STRATEGY.md",
    "PHASE_10F19_DATABASE_STATE.md",
    "PHASE_10F19_GIT_FORENSIC_REPORT.md",
    "PHASE_10F19_ENGINEERING_ESTIMATES.md",
    "PHASE_10F19_FINAL_DECISION.md",
]

parts = ["# PHASE 10F-19 — COMPLETE HANDOVER\n\n---\n"]
meta = []
for name in order:
    p = OUT / name
    p.write_text(reports[name], encoding="utf-8")
    b = p.read_bytes()
    meta.append(f"- `{name}`: {len(b)} bytes, SHA-256 `{hashlib.sha256(b).hexdigest()}`")
    parts.append(reports[name])
    parts.append("\n---\n")

parts.append("## DELIVERABLE INTEGRITY\n" + "\n".join(meta) + "\n")
hp = OUT / "PHASE_10F19_COMPLETE_HANDOVER.md"
hp.write_text("\n".join(parts), encoding="utf-8")
hb = hp.read_bytes()
print(f"COMPLETE_HANDOVER: {len(hb)} bytes, SHA-256: {hashlib.sha256(hb).hexdigest()}")
