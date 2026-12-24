# PHASE 18 — DELIVERABLE B: REPLAY AND CONCURRENCY AUDIT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Findings
- **Uniqueness & Race Prevention:** `public.notion_m2m_events` enforces `event_id UUID PRIMARY KEY`. Concurrent inserts with the same `event_id` trigger PostgreSQL `23505`, returning `409 Conflict` for `processing` or `completed` states.
- **Retry Transition:** `failed -> processing` uses an atomic `UPDATE ... WHERE event_id = $1 AND status = 'failed'`. Losing the race returns `409 Conflict`.
- **Delivery Semantics:** Provides **at-least-once delivery with idempotent/locked retries**, not strict distributed exactly-once (if the Node.js process crashes mid-Notion-sync, the row remains `processing` until operator intervention or expiration).
- **Status:** **CONDITIONAL PASS** (unit-tested with mocks; live PostgreSQL concurrency **BLOCKED**).
