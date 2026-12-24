# PHASE 33 — PROFILES UPDATE PATH INVENTORY

**Date:** 2026-12-22

| File and Line | Caller | Supabase Client | Updated Columns | Trigger Activation |
|---|---|---|---|---|
| `src/app/api/academy/leaderboard/settings/route.ts` (L29–33) | User | `authenticated` | `leaderboard_visibility` | Yes (reaches `tenant_id` check) |
| `src/app/api/admin/update-profile/route.ts` (L39) | Admin | `service_role` | Admin fields | Bypassed at top of trigger |
