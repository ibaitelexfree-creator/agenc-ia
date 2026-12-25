# PHASE 33 — LEADERBOARD VISIBILITY DEPENDENCY AUDIT

**Date:** 2026-12-22

| File | Line | Operation | Runtime Path | Database Dependency | Current Compatibility |
|---|---|---|---|---|---|
| `src/app/api/academy/leaderboard/settings/route.ts` | 32 | `UPDATE` | User-facing | `public.profiles.leaderboard_visibility` | **Incompatible** (column absent in `getxo_sec_test`) |
| `src/app/api/academy/leaderboard/route.ts` | 29–30, 41, 95 | `SELECT` | User-facing | `public.profiles.leaderboard_visibility` | **Incompatible** (column absent in `getxo_sec_test`) |
| `supabase/migrations/20260222_leaderboard_system.sql` | 3 | `ALTER TABLE` | Migration | `public.profiles.leaderboard_visibility` | **Not executed** in `getxo_sec_test` |
