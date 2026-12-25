# PHASE 18 — DELIVERABLE F: FAILURE AND RETRY ANALYSIS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Findings
- **DB Unavailable:** Fails closed with `503 Service Unavailable` before calling Notion.
- **Notion Rate Limit (`429`) / Server Error:** Marks event `failed` and returns `503` / `502`, allowing safe retry with the same `X-Event-Id`.
- **No Durable Retry Queue:** Failed events rely on caller retry or operator inspection; no background dead-letter queue is implemented.
- **Status:** **CONDITIONAL PASS** (unit-tested with mocks).
