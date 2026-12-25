# PHASE 22 — DELIVERABLE F: HMAC BYTE COMPATIBILITY RESULTS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Status:** **BLOCKED** (PostgreSQL runtime unavailable)

---

## 1. Status

- **Node.js side (`src/app/api/internal/notion-m2m/sync/route.ts` & `src/lib/security/notion-m2m.ts`):** Statically verified and unit-tested in Phases 17–20.
- **PostgreSQL side (`supabase/migrations/20260403000001_notion_m2m_trigger_candidate.sql`):** **NOT TESTED** at runtime. The known `v_body::jsonb::text` canonicalization issue remains open for isolated PostgreSQL byte-for-byte verification (ASCII, Spanish accents, Thai characters, Unicode symbols, nested objects, arrays, nulls, numbers, booleans, escaped characters, whitespace) once Gate 1–4 pass.
