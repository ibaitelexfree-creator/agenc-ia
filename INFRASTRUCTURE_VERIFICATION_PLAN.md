# Infrastructure & Traefik Verification Plan (Read-Only)

> **CRITICAL**: Do **NOT** access production from this repository or agent session. All production runtime values not present in the repository are marked `UNKNOWN` and must be verified on the production host using **read-only** commands only.

---

## 1. Intended Service Topology (Public vs. Private)

Based on the repository's Docker Compose definitions (`docker-compose.yml`, `docker-compose.develop.yml`, `apps/getxobelaeskola-web/docker-compose.yml`, `apps/getxobelaeskola-web/docker-compose.staging.yml`, `orchestration/docker-compose.yml`, `orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml`, `infra/docker/docker-compose.prod.yml`, `infra/docker/docker-compose.openclaw.yml`):

### Intended Public Services (via Traefik `websecure` / TLS)
| Service | Container | Host / Path | Internal Port | Auth / Protection |
|---|---|---|---|---|
| `web` (Prod) | `getxo-web` / `getxo-bela-prod` | `getxobelaeskola.com`, `www.getxobelaeskola.com`, `getxobelaeskola.cloud`, `www.getxobelaeskola.cloud` | `3000` | Public web app (HTTP->HTTPS redirect) |
| `web-develop` | `getxo-web-develop` | `develop.controlmanager.cloud` | `3000` | `X-Robots-Tag: noindex, nofollow`, `compress` (consider BasicAuth if non-public) |
| `mission-control` | `mission-control` | `controlmanager.cloud` | `3100` | **Gap**: No Traefik BasicAuth/ForwardAuth/IPAllowList in `docker-compose.yml` |
| `orchestrator` | `nodejs-orchestrator` | `controlmanager.cloud/orchestrator` | `3323` | **Gap**: No Traefik-level auth/IP restriction in `docker-compose.yml` |
| `jules-api` | `jules-orchestrator` | `jules-api.getxobelaeskola.cloud` | `3002` | API key in app (`JULES_API_KEY`); bound `127.0.0.1:3002` |
| `dashboard` | `jules-dashboard` | `agent.getxobelaeskola.cloud` | `80` | **Gap**: No Traefik auth middleware; host port remediated to `127.0.0.1:8080:80` |

### Intended Private / Internal Services (Loopback or Docker-Internal Only)
| Service | Container | Binding | Network | Notes |
|---|---|---|---|---|
| `staging` | `getxo-web-staging` | `127.0.0.1:3005:3000` | `n8n_default` | `traefik.enable=false` |
| `postgres` | `orchestrator-db` | `127.0.0.1:5432:5432` | `orchestrator-network` | Internal DB |
| `redis` | `orchestrator-redis` / `redis` | `127.0.0.1:6379:6379` | `orchestrator-network` / `orchestrator_net` | Internal cache/queue |
| `qdrant` | `orchestrator-qdrant` / `qdrant` | `127.0.0.1:6333:6333`, `6334` | `orchestrator-network` / `orchestrator_net` | Internal vector DB (`QDRANT_API_KEY`) |
| `prometheus` | `orchestrator-prometheus` | `127.0.0.1:9090:9090` | `orchestrator-network` | Internal metrics |
| `grafana` | `orchestrator-grafana` | `127.0.0.1:3001:3000` | `orchestrator-network` | Internal dashboards |
| `node-exporter` | - | `127.0.0.1:9100:9100` | default | Host metrics |
| `tailscale` / `control-manager` | `getxo-control-tailscale` / `getxo-control-manager` | `127.0.0.1:18789:18789` | `getxo-control-net` | Tailscale-gated gateway |
| `n8n` | `UNKNOWN` | `UNKNOWN` | `n8n_default` | External to this repo; verify on host |

---

## 2. Read-Only Production Verification Plan

### 2.1 VPS
- **Current Repo Knowledge**: `UNKNOWN` (OS, kernel, provider, specs, disk/memory usage not in repo).
- **Read-Only Checks**:
  ```bash
  uname -a
  cat /etc/os-release
  uptime
  df -h
  free -h
  ```

### 2.2 Firewall
- **Current Repo Knowledge**: `UNKNOWN` (UFW / iptables / nftables / cloud security group rules).
- **Read-Only Checks**:
  ```bash
  sudo ufw status verbose
  sudo iptables -L -n -v
  sudo nft list ruleset
  ```
- **Expected**: Only `22/tcp` (or custom SSH port), `80/tcp`, and `443/tcp` open to `0.0.0.0/0` / `::/0`. Ports `3000-3323`, `5432`, `6333`, `6379`, `8080`, `9090`, `9100` must NOT be publicly reachable.

### 2.3 SSH
- **Current Repo Knowledge**: `UNKNOWN` (SSH port, `PermitRootLogin`, `PasswordAuthentication`, `AllowUsers`).
- **Read-Only Checks**:
  ```bash
  sudo sshd -T | grep -E 'port|permitrootlogin|passwordauthentication|pubkeyauthentication|allowusers'
  ```
- **Expected**: `permitrootlogin no` (or `prohibit-password`), `passwordauthentication no`, `pubkeyauthentication yes`.

### 2.4 Traefik
- **Current Repo Knowledge**: `UNKNOWN` (Traefik container/static config is external to this repo; referenced via `n8n_default` network and `mytlschallenge` certresolver).
- **Read-Only Checks**:
  ```bash
  docker ps --filter "name=traefik" --format "table {{.ID}}\t{{.Image}}\t{{.Ports}}\t{{.Status}}"
  docker inspect $(docker ps -qf "name=traefik") --format '{{json .Args}}'
  docker exec $(docker ps -qf "name=traefik") cat /etc/traefik/traefik.yml 2>/dev/null || true
  ```
- **Verify**:
  - `--api.insecure=true` is **NOT** set.
  - Traefik dashboard (`8080` or `api@internal`) is **NOT** exposed without authentication.
  - `forwardedHeaders.trustedIPs` is configured if behind a CDN/proxy (or not trusting arbitrary `X-Forwarded-*`).
  - `docker.exposedByDefault=false` is set.

### 2.5 TLS
- **Current Repo Knowledge**: `mytlschallenge` certresolver and `websecure` entrypoint referenced in Compose labels; ACME storage/email/TLS version `UNKNOWN`.
- **Read-Only Checks**:
  ```bash
  echo | openssl s_client -servername getxobelaeskola.com -connect 127.0.0.1:443 2>/dev/null | openssl x509 -noout -dates -issuer -subject
  echo | openssl s_client -servername controlmanager.cloud -connect 127.0.0.1:443 2>/dev/null | openssl x509 -noout -dates -issuer -subject
  ```
- **Verify**: Valid non-expired Let's Encrypt certificates, TLS 1.2/1.3 only, HTTP->HTTPS 301/308 redirects active.

### 2.6 Docker Runtime
- **Current Repo Knowledge**: `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]` configured in repo Compose files; actual running containers `UNKNOWN`.
- **Read-Only Checks**:
  ```bash
  docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
  docker network ls
  docker inspect --format '{{.Name}}: CapDrop={{.HostConfig.CapDrop}} SecurityOpt={{.HostConfig.SecurityOpt}}' $(docker ps -q)
  ```

### 2.7 Environment Variables
- **Current Repo Knowledge**: Required vars (`POSTGRES_PASSWORD`, `GF_SECURITY_ADMIN_PASSWORD`, `QDRANT_API_KEY`, `DATABASE_URL`, `OPENCLAW_GATEWAY_TOKEN`, etc.) enforced in Compose; actual `.env` values on host `UNKNOWN`.
- **Read-Only Checks** (check presence only, **never** print secret values):
  ```bash
  ls -la /path/to/deploy/.env*
  cut -d= -f1 /path/to/deploy/.env
  ```

### 2.8 Public Ports
- **Current Repo Knowledge**: `UNKNOWN` on live host.
- **Read-Only Checks**:
  ```bash
  ss -tulpn
  ```
- **Verify**: Only `80`, `443`, and `SSH` are listening on `0.0.0.0` / `::`. All DBs, Redis, Qdrant, Prometheus, Grafana, and `8080` are bound to `127.0.0.1` only.

### 2.9 Service Topology
- **Current Repo Knowledge**: `n8n_default` external network + `orchestrator-network` / `orchestrator_net`; live container-to-network mapping `UNKNOWN`.
- **Read-Only Checks**:
  ```bash
  docker network inspect n8n_default --format '{{range .Containers}}{{.Name}} ({{.IPv4Address}}) {{end}}'
  ```

### 2.10 Monitoring
- **Current Repo Knowledge**: Prometheus (`127.0.0.1:9090`), Grafana (`127.0.0.1:3001`), Node Exporter (`127.0.0.1:9100`) defined in Compose; live scrape targets and alert status `UNKNOWN`.
- **Read-Only Checks**:
  ```bash
  curl -s http://127.0.0.1:9090/-/healthy
  curl -s http://127.0.0.1:3001/api/health
  ```
