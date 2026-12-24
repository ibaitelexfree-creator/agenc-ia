# PHASE 17 — DELIVERABLE K: REMAINING BLOCKERS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Remaining Blockers
1. **Live PostgreSQL Runtime Verification:** `supabase/migrations/20260403000000_notion_m2m_idempotency.sql` and `20260403000001_notion_m2m_trigger_candidate.sql` have not been executed against a live PostgreSQL instance (Docker/PostgreSQL unavailable in sandbox).
2. **Operator Secret Provisioning & Rotation:** `NOTION_M2M_SECRET` must be provisioned by an operator, and the compromised legacy secret must be rotated.
3. **Production Cutover:** Strictly prohibited during Phase 17; requires separate authorization.
