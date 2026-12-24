import os
from pathlib import Path

OUT = Path("phase03_reports")
OUT.mkdir(exist_ok=True)

def write_pdf(md_text: str, pdf_path: Path):
    """Minimal pure-Python PDF generator (Helvetica, multi-page, 80-col wrap)."""
    lines = []
    for raw in md_text.splitlines():
        raw = raw.encode("latin-1", "replace").decode("latin-1")
        while len(raw) > 90:
            lines.append(raw[:90])
            raw = raw[90:]
        lines.append(raw)

    pages = [lines[i:i+55] for i in range(0, max(1, len(lines)), 55)]
    objs = []
    # 1: Catalog, 2: Pages, 3: Font
    objs.append(b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n")
    kids = " ".join(f"{4 + i*2} 0 R" for i in range(len(pages)))
    objs.append(f"2 0 obj << /Type /Pages /Kids [{kids}] /Count {len(pages)} >> endobj\n".encode())
    objs.append(b"3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj\n")

    for i, page_lines in enumerate(pages):
        page_id = 4 + i * 2
        content_id = page_id + 1
        stream_lines = ["BT /F1 9 Tf 40 760 Td 13 TL"]
        for ln in page_lines:
            esc = ln.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            stream_lines.append(f"({esc}) Tj T*")
        stream_lines.append("ET")
        stream = "\n".join(stream_lines).encode("latin-1")
        objs.append(
            f"{page_id} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 3 0 R >> >> /Contents {content_id} 0 R >> endobj\n".encode()
        )
        objs.append(
            f"{content_id} 0 obj << /Length {len(stream)} >> stream\n".encode()
            + stream
            + b"\nendstream endobj\n"
        )

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = []
    for obj in objs:
        offsets.append(len(pdf))
        pdf.extend(obj)
    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objs)+1}\n0000000000 65535 f \n".encode())
    for off in offsets:
        pdf.extend(f"{off:010d} 00000 n \n".encode())
    pdf.extend(f"trailer << /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode())
    pdf_path.write_bytes(pdf)

reports = {
    "PHASE03_A_VPS_INVENTORY.md": """# PHASE 03 — WORKSTREAM A: FINAL VPS INVENTORY

## Objective
Reconcile the actual Docker state of `srv1368175` against the Phase 02 Master Handover (which reported 11 running / 3 exited while listing 12 running).

## Scope & Methodology
Read-only inspection via `docker ps -a`, `docker compose ls -a`, and container counts.

## Actual Results & Evidence
- **Total containers:** 15
- **Running:** 12
- **Exited:** 3
- **Paused:** 0

| Container | Status | Application | Network | Published Ports | Persistence | Verdict |
|---|---|---|---|---|---|---|
| `qdrant-independent` | Up 3 hours | Qdrant | `qdrant-net` | `127.0.0.1:6335->6333`, `127.0.0.1:6336->6334` | `/opt/qdrant/storage` | PASS |
| `getxo-web` | Up 2 days | Getxo Bela Eskola Prod | `repo_default` | `3000/tcp` | Repo/DB | PASS |
| `getxo-web-develop` | Up 4 days | Getxo Bela Eskola DEV | `getxo-develop_default` | `3000/tcp` | Repo/DB | PASS |
| `getxo-web-staging` | Up 2 weeks (healthy) | Getxo Bela Eskola Staging | `getxo-staging_default` | `127.0.0.1:3005->3000` | Repo/DB | PASS |
| `evolution_api` | Up 2 weeks | Evolution API | `evolution-api_default` | `127.0.0.1:8080->8080` | Volume | PASS |
| `postgres_evolution` | Up 2 weeks | Evolution Postgres | `evolution-api_default` | `5432/tcp` | Volume | PASS |
| `redis_evolution` | Up 2 weeks | Evolution Redis | `evolution-api_default` | `6379/tcp` | Volume | PASS |
| `n8n-n8n-1` | Up 2 weeks | n8n | `n8n_default` | `127.0.0.1:5678->5678` | Volume | PASS (Protected) |
| `n8n-n8n-worker-1` | Up 2 weeks | n8n Worker | `n8n_default` | `5678/tcp` | Volume | PASS (Protected) |
| `n8n-postgres` | Up 2 weeks | n8n Postgres | `n8n_default` | `5432/tcp` | Volume | PASS (Protected) |
| `redis` | Up 2 weeks | n8n Redis | `n8n_default` | `6379/tcp` | Volume | PASS (Protected) |
| `n8n-traefik-1` | Up 2 weeks | Traefik | `n8n_default` | `0.0.0.0:80->80`, `0.0.0.0:443->443` | `/letsencrypt` | PASS (Protected) |
| `qdrant-standalone` | Exited (255) 7 months ago | Legacy Qdrant | - | `6333-6334` (inactive) | Legacy | PRESERVED |
| `qdrant` | Exited (143) 9 months ago | Legacy Qdrant | - | - | Legacy | PRESERVED |
| `n8n-import` | Exited (0) 10 months ago | n8n Import | - | - | - | PRESERVED (Protected) |

## Findings & Status
- Discrepancy resolved: **12 running + 3 exited = 15 total** (Phase 02 miscounted 12 as 11).
- **Status: PASS**. Protected resources were not modified.
""",
    "PHASE03_B_QDRANT_VALIDATION.md": """# PHASE 03 — WORKSTREAM B: QDRANT INDEPENDENT SERVICE VALIDATION

## Objective
Validate `qdrant-independent` health, authentication, network exposure, functional vector operations, legacy datasets, and image version.

## Actual Results & Evidence
1. **Service Health (B1):** `http://127.0.0.1:6335/healthz` -> `HTTP 200` (`healthz check passed`). Restart policy: `unless-stopped`.
2. **Authentication (B2):**
   - Unauthenticated `GET /collections` -> `HTTP 401`.
   - Authenticated `GET /collections` (using `QDRANT_API_KEY` from `/opt/qdrant/.env`, perms `-rw------- root:root`) -> `HTTP 200` (`{"result":{"collections":[]},"status":"ok"}`).
   - API key was never printed or logged.
3. **Network Exposure (B3):** Bound strictly to `127.0.0.1:6335` (REST) and `127.0.0.1:6336` (gRPC). Not exposed on `0.0.0.0`. SSH tunnel `ssh -N -L 6335:127.0.0.1:6335 vps` is viable.
4. **Functional Vector Test (B4):**
   - Created collection `phase03_verification_20261220` (`HTTP 200`).
   - Inserted point `id: 1` with vector `[0.1, 0.2, 0.3, 0.4]` and payload `{"phase":"03","test":true}` (`HTTP 200`).
   - Retrieved point `1` (`HTTP 200`, cosine-normalized vector `[0.18257418, 0.36514837, 0.5477226, 0.73029673]`).
   - Collection left intact for authorized cleanup.
5. **Legacy Datasets (B5):**
   - `/root/getxobelaeskola/data/qdrant` (326M): `core__code`, `getxo__code`, `getxobelaeskola_code`.
   - `/opt/antigravity/qdrant` (1.7G): 16 collections (`agenc_ia__code`, `agenc_ia__conversations`, `cerebro__code`, `core__conversations`, `core__decisions`, `getxo__calendario`, `getxo__conversations`, `getxo__emails`, `getxobelaeskola__code`, `ide__learnings_negative`, `ide__learnings_positive`, `local__conversations`, `test__*`).
   - Recommendation: Use Qdrant snapshot API or `qdrant-client` scroll+upsert from a temporary read-only container to migrate desired collections into `qdrant-independent`.
6. **Image Version (B6):** Running `qdrant/qdrant:latest` (`sha256:f1c7272cdac52b38c1a0e89313922d940ba50afd90d593a1605dbbc214e66ffb`). Risk: unexpected breaking upgrades. Recommendation: Pin to explicit semver tag (e.g. `qdrant/qdrant:v1.12.x`).

## Status
- **Status: PASS** (with INFO/LOW recommendation to pin `:latest`). Protected resources were not modified.
""",
    "PHASE03_C_FIREWALL_DOCKER_SECURITY.md": """# PHASE 03 — WORKSTREAM C: FIREWALL AND DOCKER NETWORK SECURITY

## Objective
Verify UFW, iptables, listening sockets, and Docker network exposure.

## Actual Results & Evidence
- **UFW:** Active. Default: `deny (incoming)`, `allow (outgoing)`, `deny (routed)`. Allowed: `22/tcp`, `80/tcp`, `443/tcp` (IPv4 & IPv6).
- **Public Listening Sockets (`ss -tulpn`):**
  - `0.0.0.0:22` / `[::]:22` (`sshd`) — SSH access.
  - `0.0.0.0:80` / `[::]:80` (`docker-proxy` -> `n8n-traefik-1`) — HTTP redirect to HTTPS.
  - `0.0.0.0:443` / `[::]:443` (`docker-proxy` -> `n8n-traefik-1`) — HTTPS reverse proxy.
- **Localhost-Only Sockets (`127.0.0.1`):**
  - `5678` (n8n), `8080` (Evolution API), `3005` (Staging), `6335` & `6336` (Qdrant), `65529` & `1721` (monarx-agent), `53` (systemd-resolve).
- **iptables `DOCKER-USER`:** Empty (no custom rules), but all non-Traefik container ports are bound to `127.0.0.1`, preventing external access.

## Status
- **Status: PASS**. No unexpected public database or management ports.
""",
    "PHASE03_D_TRAEFIK_SECURITY.md": """# PHASE 03 — WORKSTREAM D: TRAEFIK SECURITY REVIEW

## Objective
Assess actual exposure of `--api.insecure=true` on `n8n-traefik-1` without modifying n8n.

## Actual Results & Evidence
- `n8n-traefik-1` Cmd includes `--api.insecure=true`.
- Published ports: `0.0.0.0:80->80/tcp`, `0.0.0.0:443->443/tcp` (port `8080` is NOT published by Traefik).
- Host `127.0.0.1:8080/api/overview` returned `HTTP 404` (port `127.0.0.1:8080` is occupied by `evolution_api`, not Traefik).
- **Distinction:**
  - Insecure API enabled: **YES** (inside container).
  - Reachable from host: **NO** (port 8080 not published).
  - Reachable publicly: **NO**.
  - Reachable from `n8n_default` Docker network: **YES** (on container IP `172.18.0.7:8080` from other containers on `n8n_default`).

## Status
- **Status: PASS** (Low risk; isolated to `n8n_default` internal network). Protected n8n was not modified.
""",
    "PHASE03_E_PRESERVED_SERVICES.md": """# PHASE 03 — WORKSTREAM E: PRESERVED SERVICES HEALTH CHECK

## Actual Results & Evidence
| Service | Endpoint / Container | Result | Status |
|---|---|---|---|
| Getxo Bela Eskola Prod | `https://getxobelaeskola.com` (`getxo-web`) | `HTTP 307` -> `/es/` | **PASS** |
| Getxo Bela Eskola DEV | `https://develop.controlmanager.cloud` (`getxo-web-develop`) | `HTTP 307` -> `/es/` | **PASS** |
| Staging | `http://127.0.0.1:3005` (`getxo-web-staging`) | `HTTP 307` -> `/es/`, commit `304371a6`, 43.84 MiB RAM | **PASS** |
| n8n | `https://n8n.srv1368175.hstgr.cloud` (`n8n-n8n-1`) | `HTTP 200` | **PASS** |
| Evolution API | `http://127.0.0.1:8080` (`evolution_api`, `postgres_evolution`, `redis_evolution`) | `HTTP 200`, all 3 Up 2 weeks | **PASS** |

## Status
- **Status: PASS**. All preserved services are operational.
""",
    "PHASE03_F_ENVIRONMENTAL_CRON.md": """# PHASE 03 — WORKSTREAM F: ENVIRONMENTAL CRON VERIFICATION

## Actual Results & Evidence
- Root crontab contains:
  `*/5 * * * * cd /opt/getxo-sailing && /usr/bin/node scripts/sync-environmental-data.js >> /opt/getxo-sailing/logs/sync.log 2>&1`
- `/opt/getxo-sailing/logs/sync.log` was updated at `Dec 20 11:15` (439,484 bytes), confirming the cron runs every 5 minutes.
- **CRITICAL FINDING:** `tail -n 15 /opt/getxo-sailing/logs/sync.log` shows `Error: connect ECONNREFUSED 127.0.0.1:5432`.
- `sync-environmental-data.js` uses `process.env.DATABASE_URL` to connect to PostgreSQL on `127.0.0.1:5432`. Since no PostgreSQL is listening on `127.0.0.1:5432` on the host, the sync fails on every run.

## Status
- **Status: FAIL** (Cron executes on schedule, but database connection to `127.0.0.1:5432` fails). Protected `/opt/getxo-sailing` was not modified.
""",
    "PHASE03_G_RESOURCE_PERFORMANCE.md": """# PHASE 03 — WORKSTREAM G: RESOURCE AND PERFORMANCE AUDIT

## Actual Results & Evidence
| Resource | Current Usage | Previous Baseline | Change | Assessment |
|---|---|---|---|---|
| RAM | 3,129 MiB used / 7,940 MiB total (4,811 MiB avail) | Unavailable | N/A | Healthy |
| Swap | 1,309 MiB used / 6,143 MiB total | Unavailable | N/A | Healthy |
| Disk (`/dev/sda1`) | 60G used / 96G total (63%, 37G free) | Unavailable | N/A | Healthy |
| Docker Images | 30.8 GB total (27.22 GB / 88% reclaimable) | Unavailable | N/A | Optimization opportunity |
| Docker Build Cache | 10.49 GB total (6.135 GB reclaimable) | Unavailable | N/A | Optimization opportunity |

## Status
- **Status: PASS**. No pruning was performed.
""",
    "PHASE03_H_BACKUP_INTEGRITY.md": """# PHASE 03 — WORKSTREAM H: BACKUP INTEGRITY VERIFICATION

## Actual Results & Evidence
- Directory `/root/backups/phase02_2026-12-20/` exists with `drwx------` (`root:root`).
- `sha256sum -c SHA256SUMS` returned **OK** for all 12 files.
- **Data Content Finding:**
  - `opt_antigravity_qdrant.tar.gz` (318 MB) and `root_getxobelaeskola_qdrant.tar.gz` (272 MB) are substantial.
  - `orchestrator_db.sql.gz` (40 bytes), `orchestrator_db_dumpall.sql.gz` (48 bytes), and `orchestration_qdrant-data.tar.gz` (403 bytes) are effectively empty.

## Status
- **Status: WARNING** (Checksums valid, but 3 orchestrator/qdrant backup archives contain no meaningful data).
""",
    "PHASE03_I_CLEANUP_COMPLETENESS.md": """# PHASE 03 — WORKSTREAM I: SECURITY AND CLEANUP COMPLETENESS

## Actual Results & Evidence
- Systemd services: None belonging to removed apps.
- Processes: None belonging to removed apps (`ollama` username in `ps aux` is only UID mapping for `n8n-postgres` and `redis` containers).
- Directories: None in `/opt/*` or `/root/*` for removed apps.
- Exited containers: `qdrant-standalone`, `qdrant`, `n8n-import` (all intentionally preserved).

## Status
- **Status: PASS**. No active orphans of removed applications found.
""",
    "PHASE03_J_FINAL_SECURITY_ASSESSMENT.md": """# PHASE 03 — WORKSTREAM J: FINAL SECURITY ASSESSMENT

## Consolidated Findings
| ID | Severity | Description | Affected Service | Recommended Remediation | Auth Required |
|---|---|---|---|---|---|
| F-01 | HIGH | Environmental sync cron fails with `ECONNREFUSED 127.0.0.1:5432` | `/opt/getxo-sailing` | Update `DATABASE_URL` in `/opt/getxo-sailing/.env` to point to active DB | Yes |
| F-02 | LOW | `qdrant-independent` uses `:latest` tag | `qdrant-independent` | Pin to explicit semver tag (e.g. `v1.12.x`) | Yes |
| F-03 | LOW | 33.3 GB reclaimable Docker images/build cache | Docker host | Run `docker image prune` / `docker builder prune` with approval | Yes |
| F-04 | INFO | 3 Phase 02 backup archives are empty (40-403 bytes) | Backups | Note that Jules DB/Qdrant backups are empty | No |
| F-05 | INFO | Traefik `--api.insecure=true` enabled on `n8n_default` | `n8n-traefik-1` | Keep as-is due to n8n protection; not exposed to host/internet | No |

## Status
- **Status: CONDITIONAL PASS** (Security posture is strong; operational fix needed for F-01).
"""
}

master_parts = [
    "# PHASE 03 — MASTER HANDOVER REPORT\n",
    "**Host:** `srv1368175` (Ubuntu 24.04.3 LTS)  ",
    "**Final Acceptance Decision:** **CONDITIONAL PASS**  ",
    "**Conditions:** (1) Resolve `ECONNREFUSED 127.0.0.1:5432` in `/opt/getxo-sailing/scripts/sync-environmental-data.js` (`DATABASE_URL`); (2) Note 3 empty Phase 02 backup archives (`orchestrator_db*.sql.gz`, `orchestration_qdrant-data.tar.gz`).\n\n---\n"
]

for fname, content in reports.items():
    p = OUT / fname
    p.write_text(content, encoding="utf-8")
    write_pdf(content, OUT / fname.replace(".md", ".pdf"))
    master_parts.append(content)
    master_parts.append("\n---\n")

master_md = "\n".join(master_parts)
(OUT / "PHASE03_MASTER_HANDOVER.md").write_text(master_md, encoding="utf-8")
write_pdf(master_md, OUT / "PHASE03_MASTER_HANDOVER.pdf")
print("Generated", len(reports) + 1, "MD and PDF reports in", OUT)
