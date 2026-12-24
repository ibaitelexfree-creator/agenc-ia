# 33M22_04 — COLUMN DEFINITION VERIFICATION

**Phase:** 33M-22 (STRICT READ-ONLY)

| Column | Type | Default | Nullability | Constraints / Notes |
|---|---|---|---|---|
| `leaderboard_visibility` | `text` | `'private'` | `NOT NULL` | `CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'))` |
| `modules_completed` | `integer` | `0` | Nullable (`DEFAULT 0`) | Counter maintained by `recalculate_modules_completed(uuid[])` |
| `current_streak` | `integer` | `0` | Nullable (`DEFAULT 0`) | Maintained by achievement/activity logic |
| `tenant_id` | `uuid` | `'00000000-0000-0000-0000-000000000000'::uuid` (or `'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'::uuid` if `tenants` exists) | `NOT NULL` | Requires `idx_profiles_tenant_id` index; nullable UUID alone does not enforce tenant isolation without RLS + `get_tenant_id()` |
