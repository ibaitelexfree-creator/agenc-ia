# PHASE 14 — DELIVERABLE F: NOTION M2M REMEDIATION PLAN

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Root Cause
- Supabase database triggers (`actividades`, `cursos`, `embarcaciones`, `habilidades`, `instructores`, `profiles`, `reservas_alquiler`) POST to `https://getxobelaeskola.cloud/api/notion/sync` with a shared secret in URL query parameters (now compromised).
- `/api/notion/sync` uses `requireAdmin()` (cookie-based Supabase user session), causing an authentication mismatch and potential HTTP 402/401/403 failures.
- `profiles` and `reservas_alquiler` triggers transmit full `OLD`/`NEW` payloads containing PII.

## 2. Target M2M Architecture (Requires Operator Authorization)
1. **Dedicated M2M Endpoint:** Create `/api/internal/notion-m2m/sync` (or equivalent) separate from user-session `requireAdmin()` routes.
2. **HMAC-SHA256 Request Signing:**
   - Headers: `X-Notion-Signature` (HMAC-SHA256 of `timestamp + "." + rawBody`), `X-Notion-Timestamp` (reject if > 5 minutes skew), `X-Event-Id` (UUIDv4).
   - Remove all secrets from URL query parameters.
3. **Replay & Idempotency:** Store processed `X-Event-Id` values with TTL/unique constraint to prevent replay attacks.
4. **Minimal Payload:** Send only entity type, record ID, and operation (`INSERT`/`UPDATE`/`DELETE`)—never raw PII (`DNI`, `email`, `telefono`) in webhook payloads.
5. **Environment Isolation:**
   - Separate `NOTION_M2M_SECRET` per environment.
   - Disable Notion sync triggers in DEVELOP by default.
6. **Containment & Rotation:** Rotate the compromised trigger secret and update production triggers only with explicit operator authorization.
