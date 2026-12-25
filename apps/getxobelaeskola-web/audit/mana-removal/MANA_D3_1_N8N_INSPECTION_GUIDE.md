# MANA D3.1 — N8N INSPECTION GUIDE

**Target:** Shared n8n instance  
**Status:** **UNKNOWN** (`N8N_API_KEY` and `N8N_BASE_URL` not configured locally)  
**Date:** 2026-12-24

---

## 1. Safe Manual Inspection Steps (n8n UI, Read-Only)

1. Open n8n UI → **Credentials** → filter by `Supabase` or `getxo` / `xbledhifomblirxurtyv`.
2. Record credential names and which workflows reference them (do **not** export or reveal secret values).
3. Search **Workflows** for any **HTTP Request** nodes targeting `xbledhifomblirxurtyv.supabase.co` (headers `apikey` / `Authorization: Bearer`).
4. Do **not** execute, edit, or save workflows during inspection.
