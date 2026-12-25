# MANA SERVICE_ROLE ROTATION PLAN (OPERATION D2 — ZERO-DOWNTIME)

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Status:** PROPOSED — **NOT EXECUTED (Awaiting Human Authorization)**  
**Date:** 2026-12-24

---

## 1. Key Architecture & Compatibility

- **Production (`admin.ts` lines 101–110):** Passes `process.env.SUPABASE_SERVICE_ROLE_KEY` directly to `createClient<Database>(...)` without JWT decoding — **compatible with `sb_secret_...` with 0 code changes**.
- **DEVELOP (`admin.ts` lines 60–81):** Calls `decodeSupabaseJwtPayload(serviceRoleKey)` and rejects non-JWT keys — only affects DEVELOP if DEVELOP migrates to `sb_secret_...`.
- **Legacy `anon` Key Impact:** Disabling legacy API keys in Supabase also disables the legacy `anon` key. Before disabling legacy keys, the production frontend (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) must be migrated to a new `sb_publishable_...` key.
- **JWT Signing Key Separation:** API key migration (`service_role` → `sb_secret_...`) is **separate** from JWT signing key migration (legacy HS256 secret → asymmetric signing keys). Only API key migration is required for this incident; do not combine both in one step.

---

## 2. Zero-Downtime Migration Sequence

1. **Create New Keys (Dashboard):** In `xbledhifomblirxurtyv` → Project Settings → API Keys, create a new `sb_secret_...` key (and `sb_publishable_...` key for frontend) while keeping legacy keys active.
2. **Inspect Unknown Consumers:** Check VPS `.env`, GitHub Production Secrets, and n8n credentials for any legacy `service_role` or `anon` key usage.
3. **Update Backend & Frontend:** Update `SUPABASE_SERVICE_ROLE_KEY` (`sb_secret_...`) and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (`sb_publishable_...`) in VPS `.env`, GitHub Prod Secrets, and n8n, then restart `getxobelaeskola-web`.
4. **Verify Zero Legacy Usage:** Confirm homepage, auth, `api/module/[id]`, metering, and n8n workflows succeed using the new keys.
5. **Disable Legacy Keys:** In Supabase Dashboard, disable the legacy `anon` and `service_role` keys.
6. **Confirm Revocation & Cleanup:** Verify the old `service_role` key returns `401 Unauthorized`, then delete `debug_getxo_manafish.js`.
