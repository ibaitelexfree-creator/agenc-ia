# PHASE 20 — DELIVERABLE G: REPLAY AND CONCURRENCY RUNTIME

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Status: BLOCKED (PostgreSQL Runtime) / PASS (Mocked Unit Tests)
- **Delivery Model:** At-least-once delivery with idempotent/locked retries.
- **Mocked Unit Tests:** `29/29` passed in `route.test.ts` (duplicate `completed`/`processing` -> `409`, `failed -> processing` atomic reclaim -> `200`, lost race -> `409`, persistence failure -> `503`).
- **Live PostgreSQL Concurrency:** **BLOCKED**.
