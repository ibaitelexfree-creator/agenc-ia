# 33M23_02 — COLUMN DEFINITION RECONCILIATION

**Phase:** 33M-23 (STRICT READ-ONLY)

| Column | Type | Default | NOT NULL | CHECK / Index | Historical Conflicts |
|---|---|---|---|---|---|
| `leaderboard_visibility` | `text` | `'private'` | Yes | `CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'))` | None |
| `modules_completed` | `integer` | `0` | No | None | None |
| `current_streak` | `integer` | `0` | No | None (`INT` = `integer`) | None |
| `tenant_id` | `uuid` | `'00000000-0000-0000-0000-000000000000'::uuid` | Yes | `idx_profiles_tenant_id` | `20250224000000` uses `0000...`; `20260222000000` uses `e7f8...` + FK to `tenants(id)` |

- **`ADD COLUMN IF NOT EXISTS` risk:** If a column already existed with a wrong type/default, `ADD COLUMN IF NOT EXISTS` would skip it. In `getxo_sec_test`, none of the 4 columns exist, so this risk does not apply.
