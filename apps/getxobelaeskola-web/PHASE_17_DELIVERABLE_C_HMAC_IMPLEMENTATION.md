# PHASE 17 — DELIVERABLE C: HMAC IMPLEMENTATION

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Implemented Files
- `src/lib/security/notion-m2m.ts`:
  - `getNotionM2MConfig()` — fail-closed configuration loader.
  - `buildCanonicalSigningString()` — deterministic canonical string builder.
  - `signNotionM2MRequest()` — HMAC-SHA256 `v1=<hex>` signer.
  - `verifyNotionM2MHeaders()` — strict header, UUIDv4, timestamp skew, and `crypto.timingSafeEqual` verification.
- `src/app/api/internal/notion-m2m/sync/route.ts`:
  - `POST` handler reading raw body text before JSON parsing.
