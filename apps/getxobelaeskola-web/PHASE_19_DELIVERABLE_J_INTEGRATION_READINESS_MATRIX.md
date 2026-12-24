# PHASE 19 — DELIVERABLE J: INTEGRATION READINESS MATRIX

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

| Component | Static verification | Unit tests | PostgreSQL runtime | API integration | Production |
|---|---|---|---|---|---|
| Idempotency migration | PASS | N/A | BLOCKED | N/A | NOT AUTHORIZED |
| RLS policies | PASS | PASS (static) | BLOCKED | N/A | NOT AUTHORIZED |
| Sensitive table grants | PASS | PASS (static) | BLOCKED | N/A | NOT AUTHORIZED |
| SECURITY DEFINER RPCs | PASS | PASS (static) | BLOCKED | NOT TESTED | NOT AUTHORIZED |
| HMAC authentication | PASS | PASS | N/A | NOT TESTED | NOT AUTHORIZED |
| Trigger serialization | CONDITIONAL PASS | N/A | BLOCKED | NOT TESTED | NOT AUTHORIZED |
| Replay protection | PASS | PASS (mocked) | BLOCKED | NOT TESTED | NOT AUTHORIZED |
| Notion API | PASS | PASS (mocked) | N/A | BLOCKED | NOT AUTHORIZED |
