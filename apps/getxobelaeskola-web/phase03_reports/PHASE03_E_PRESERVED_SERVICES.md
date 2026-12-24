# PHASE 03 — WORKSTREAM E: PRESERVED SERVICES HEALTH CHECK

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
