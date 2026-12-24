import hashlib
from pathlib import Path

OUT = Path("phase10f17_reports")
OUT.mkdir(exist_ok=True)

reports = {
    "PHASE_10F17_EXECUTIVE_REPORT.md": """# PHASE 10F-17 — EXECUTIVE REPORT
- **Decision:** **PASS** (Conflict fully understood, dependencies documented, safe remediation options ready).
- **Conflict:** `getxo-sec-test` (`postgres:15`, `127.0.0.1:54322->5432/tcp`, `Restart=no`, `Labels={}`) occupies port `54322`.
- **Recommended Remediation:** **Option B** — Change `db.port` in `supabase/config.toml` from `54322` to `54332` (free) to avoid touching `getxo-sec-test`, OR **Option A** — Stop `getxo-sec-test` only with explicit authorization.
- **Changes Made:** NONE (strictly read-only).
""",
    "PHASE_10F17_DOCKER_CONTAINER_FORENSICS.md": """# PHASE 10F-17 — DOCKER CONTAINER FORENSICS (`getxo-sec-test`)
- **ID:** `ec8fe6f6fe652981b2215c7ae5163c6707e954914704a5b6ea02ce3638650f77`
- **Image:** `postgres:15` | **Status:** `running` | **Restart:** `no`
- **Created/Started:** `2026-12-20T16:04:51Z`
- **Ports:** `127.0.0.1:54322->5432/tcp`
- **Mounts:** Anonymous local volume `36e903f0700598cb2a603438daa76a184643cb5b8d4ff517e65e5e10e175f0d7` -> `/var/lib/postgresql/data`
- **Network:** `bridge` (`172.17.0.3`) | **Labels:** `{}` (not Compose-managed)
- **Purpose:** **UNKNOWN** (standalone `postgres:15` container likely from security/app testing; not part of Supabase CLI).
""",
    "PHASE_10F17_PORT_OCCUPANCY_ANALYSIS.md": """# PHASE 10F-17 — PORT OCCUPANCY ANALYSIS
- `54322`: **OCCUPIED** (`127.0.0.1:54322`, PID `40284`, `getxo-sec-test`)
- `54320` (shadow), `54321` (API), `54323` (Studio), `54324` (local_smtp), `54332` (alt DB): **FREE**
""",
    "PHASE_10F17_SUPABASE_PORT_DEPENDENCIES.md": """# PHASE 10F-17 — SUPABASE PORT DEPENDENCIES
- `supabase/config.toml`: `api.port=54321`, `db.port=54322`, `db.shadow_port=54320`, `db.pooler.port=54329`, `studio.port=54323`, `local_smtp.port=54324`, `analytics.port=54327`.
- **Repo references to `54322`:** None in `src/` or `scripts/`. Changing `db.port` alone is sufficient for `supabase start`.
""",
    "PHASE_10F17_REMEDIATION_OPTIONS.md": """# PHASE 10F-17 — REMEDIATION OPTIONS
- **Option A (Stop `getxo-sec-test`):** Reversible, 0 config changes, requires explicit authorization since purpose is UNKNOWN.
- **Option B (Change `db.port = 54332` in `supabase/config.toml`):** **RECOMMENDED** — Zero interruption to `getxo-sec-test`, 1-line reversible edit, < 5 min.
- **Option C (Separate isolated project):** Unnecessary overhead.
""",
    "PHASE_10F17_MIGRATION_SAFETY_REPORT.md": """# PHASE 10F-17 — MIGRATION SAFETY REPORT
- `docker ps -a --filter "name=supabase"`: **0 containers**
- `docker volume ls --filter "name=supabase"`: **0 volumes**
- **Migrations Executed:** `0` (aborted at container port bind). All 118 SQL files untouched.
""",
    "PHASE_10F17_GIT_FORENSIC_REPORT.md": """# PHASE 10F-17 — GIT FORENSIC REPORT
- **Branch:** `develop` | **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **config.toml SHA-256:** `3783066733E043D4970F30941D276FCD8623811605A79EA56CAE3BBC861DDBCA` (only the authorized `[inbucket]` -> `[local_smtp]` change from Phase 10F-16).
""",
    "PHASE_10F17_ENGINEERING_ESTIMATES.md": """# PHASE 10F-17 — ENGINEERING ESTIMATES
- **Updated Progress:** **84%** (conflict diagnosed)
- **Remaining Estimated Hours:** **~5.0 hours**
""",
    "PHASE_10F17_FINAL_DECISION.md": """# PHASE 10F-17 — FINAL DECISION
- **Decision:** **PASS** — Port 54322 conflict fully diagnosed; Option B (`db.port = 54332`) recommended. Waiting for explicit authorization.
"""
}

order = [
    "PHASE_10F17_EXECUTIVE_REPORT.md",
    "PHASE_10F17_DOCKER_CONTAINER_FORENSICS.md",
    "PHASE_10F17_PORT_OCCUPANCY_ANALYSIS.md",
    "PHASE_10F17_SUPABASE_PORT_DEPENDENCIES.md",
    "PHASE_10F17_REMEDIATION_OPTIONS.md",
    "PHASE_10F17_MIGRATION_SAFETY_REPORT.md",
    "PHASE_10F17_GIT_FORENSIC_REPORT.md",
    "PHASE_10F17_ENGINEERING_ESTIMATES.md",
    "PHASE_10F17_FINAL_DECISION.md",
]

parts = ["# PHASE 10F-17 — COMPLETE HANDOVER\n\n---\n"]
meta = []
for name in order:
    p = OUT / name
    p.write_text(reports[name], encoding="utf-8")
    b = p.read_bytes()
    meta.append(f"- `{name}`: {len(b)} bytes, SHA-256 `{hashlib.sha256(b).hexdigest()}`")
    parts.append(reports[name])
    parts.append("\n---\n")

parts.append("## DELIVERABLE INTEGRITY\n" + "\n".join(meta) + "\n")
hp = OUT / "PHASE_10F17_COMPLETE_HANDOVER.md"
hp.write_text("\n".join(parts), encoding="utf-8")
hb = hp.read_bytes()
print(f"COMPLETE_HANDOVER: {len(hb)} bytes, SHA-256: {hashlib.sha256(hb).hexdigest()}")
