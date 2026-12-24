# PHASE 22 — DELIVERABLE J: FINAL SECURITY MATRIX

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

| Component | Static | Unit tests | Runtime | External integration | Result |
|---|---|---|---|---|---|
| PostgreSQL environment | N/A | N/A | **BLOCKED** | N/A | **BLOCKED** |
| RLS policies | **PASS** | **PASS** (mocked) | **BLOCKED** | N/A | **BLOCKED** |
| Sensitive grants | **PASS** | **PASS** (mocked) | **BLOCKED** | N/A | **BLOCKED** |
| SECURITY DEFINER RPCs | **PASS** | **PASS** (mocked) | **BLOCKED** | N/A | **BLOCKED** |
| Idempotency migration | **PASS** | **PASS** (mocked) | **BLOCKED** | N/A | **BLOCKED** |
| HMAC compatibility | **CONDITIONAL PASS** | **PASS** (Node.js) | **BLOCKED** | **BLOCKED** | **BLOCKED** |
| Replay protection | **PASS** | **PASS** (mocked) | **BLOCKED** | **BLOCKED** | **BLOCKED** |
| Notion API | **PASS** | **PASS** (mocked) | **BLOCKED** | **BLOCKED** | **BLOCKED** |
