# 33M22_03 — SCHEMA DRIFT MATRIX

**Phase:** 33M-22 (STRICT READ-ONLY)

| Object / Column | Expected (Repository Migrations) | Actual (`getxo_sec_test`) | Status |
|---|---|---|---|
| `profiles.leaderboard_visibility` | `text NOT NULL DEFAULT 'private' CHECK (...)` | Missing | **DRIFT** |
| `profiles.modules_completed` | `integer DEFAULT 0` | Missing | **DRIFT** |
| `profiles.current_streak` | `integer DEFAULT 0` | Missing | **DRIFT** |
| `profiles.tenant_id` | `uuid NOT NULL DEFAULT ...` | Missing | **DRIFT** |
| `supabase_migrations.schema_migrations` | Present | Missing | **DRIFT** |
| `profiles_leaderboard_backup_33m8` | Not yet populated | Exists (0 rows, RLS enabled/forced) | **EMPTY** |
