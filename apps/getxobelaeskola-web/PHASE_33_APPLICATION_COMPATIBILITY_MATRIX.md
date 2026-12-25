# PHASE 33 — APPLICATION COMPATIBILITY MATRIX

**Date:** 2026-12-22

| State | `leaderboard/route.ts` | `leaderboard/settings/route.ts` |
|---|---|---|
| A. Current database | Fails (`leaderboard_visibility` missing) | Fails (`leaderboard_visibility` + `tenant_id` trigger) |
| B. After Option C only | Fails (`leaderboard_visibility` missing) | Fails (`leaderboard_visibility` missing) |
| C. After Leaderboard migration only | Works (with `service_role`/grants) | Fails (`tenant_id` in trigger) |
| D. After BOTH Option C + Leaderboard migration | **Compatible** | **Compatible** (with `profiles UPDATE` grant) |
