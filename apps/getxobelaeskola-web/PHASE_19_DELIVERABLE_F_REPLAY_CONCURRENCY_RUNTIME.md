# PHASE 19 — DELIVERABLE F: REPLAY AND CONCURRENCY RUNTIME

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Delivery Model & Runtime Status
- **Delivery Model:** **At-least-once delivery with idempotent/locked retries** (not strict distributed exactly-once).
- **Unit Tests (Mocked Supabase):** `29/29` passed in `route.test.ts`, covering duplicate `completed` (`409`), in-flight `processing` (`409`), atomic `failed -> processing` reclaim (`200`), lost race (`409`), and persistence failure (`503`).
- **Live PostgreSQL Concurrency:** **BLOCKED** (no PostgreSQL runtime).
