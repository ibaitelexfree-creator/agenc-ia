# 33M23_05 — CORRECTED IMPLEMENTATION PROPOSAL

**Phase:** 33M-23 (STRICT READ-ONLY — NOT EXECUTED)

## 1. Exact SQL
```sql
BEGIN;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'::uuid;

CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON public.profiles(tenant_id);

COMMIT;
```

## 2. Preconditions, Verification & Authorization
- **Preconditions:** Confirm `getxo_sec_test` (PG 15.20), confirm none of the 4 columns exist.
- **Post-Migration Verification:** Query `information_schema.columns` for `public.profiles` to confirm all 4 columns, types, defaults, and `idx_profiles_tenant_id`.
- **Authorization Checkpoints:** (1) Authorize prerequisite migration; (2) Authorize Gate 1 Stages A–F.
