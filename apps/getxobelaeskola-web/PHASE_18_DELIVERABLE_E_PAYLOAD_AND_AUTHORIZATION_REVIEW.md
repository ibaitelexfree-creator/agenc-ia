# PHASE 18 — DELIVERABLE E: PAYLOAD AND AUTHORIZATION REVIEW

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Findings
- **Allowlist:** Only `actividades`, `cursos`, `embarcaciones`, `habilidades`, `instructores`, `profiles`, `reservas_alquiler` and `db.record.changed` (`INSERT`/`UPDATE`/`DELETE`) are accepted.
- **PII & SSRF:** Nested objects, unexpected top-level keys, `dni`/`email`/`telefono`/`stripe_*`, and arbitrary Notion database IDs/URLs are rejected (`400 Bad Request`).
- **Status:** **PASS** (static review + unit tests).
