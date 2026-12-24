# PHASE 03 — WORKSTREAM B: QDRANT INDEPENDENT SERVICE VALIDATION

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
