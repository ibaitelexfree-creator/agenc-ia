# PHASE 10D — VPS FORENSIC REPORT

## 1. Task 1: VPS Connectivity — **PASS**
- **Host:** `srv1368175.hstgr.cloud` (`Host vps` in `~/.ssh/config`)
- **Test:** `ssh -o BatchMode=yes -o ConnectTimeout=10 vps "echo SSH_OK"` -> `SSH_OK` (exit code 0).
- **Finding:** VPS is currently reachable via SSH. Run `50475029362` experienced a transient SSH TCP timeout; no firewall or SSH config changes are needed.

## 2. Task 2: Repository Forensics — **PASS**
| Checkout | Path | Branch | HEAD SHA | Status |
|---|---|---|---|---|
| Production | `/opt/getxo-production/repo` | `production` | `cf78e3f7414be0d3f547a2ece93ab4c1bf4c086c` | `?? apps/getxobelaeskola-web/package-lock.json` |
| DEVELOP | `/opt/getxo-production/getxo-develop` | `develop` | `d1c2f7db04990f3fd02958e0bc4f95643ac10ccc` | Clean |
| Staging | `/opt/getxo-staging` | (present) | (not inspected) | — |

## 3. Task 3: Environment File Forensics — **FAIL (DEVELOP)**
- `/opt/getxo-production/.env.production`: Exists (`2846` bytes, `-rw------- root root`).
- `/opt/getxo-production/repo/.env`: Symlink `-> ../.env.production`.
- `/opt/getxo-production/.env.develop`: **MISSING** (does not exist).
- `/opt/getxo-production/getxo-develop/.env`: **MISSING** (`No such file or directory`).

## 4. Task 4: Container Forensics — **PASS**
| Container | Image | Status | Ports |
|---|---|---|---|
| `getxo-web` | `getxo-web:latest` | Up 35 hours | `3000/tcp` |
| `getxo-web-develop` | `getxo-web-develop:latest` | Up 3 days | `3000/tcp` |
| `getxo-web-staging` | `getxobelaeskola-staging:v-current` | Up 2 weeks (healthy) | `127.0.0.1:3005->3000/tcp` |
| `n8n-traefik-1` | `traefik` | Up 2 weeks | `80/tcp`, `443/tcp` |
