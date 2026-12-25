# PHASE 10F-22: SUPABASE CLI MIGRATION SEMANTICS

**Scope:** Investigation of Supabase CLI migration-history tracking, `supabase_migrations.schema_migrations`, `migration up` / `db push` / `migration repair`, duplicate timestamps, and baseline workflows.  
**Sources:** Authoritative Supabase CLI documentation (`supabase.com/docs`) and CLI behavior references.  
**Note:** Exact local CLI version could not be printed inside the sandbox (`EPERM` on `~/.supabase/telemetry.json`); all behavioral claims below are classified by confidence.

## 1. Key Semantic Findings
1. **`supabase_migrations.schema_migrations` Structure & Purpose (`VERIFIED`):**
   - Stores applied migration `version` (the numeric timestamp prefix of each migration filename, e.g., `20240101000000`).
   - The CLI determines whether a migration is applied by comparing the `version` prefixes in `supabase/migrations/` against `supabase_migrations.schema_migrations`.
2. **`supabase migration up` vs `supabase db push` vs `supabase migration repair` (`VERIFIED`):**
   - `supabase migration up`: Applies pending local migrations to the **local** Docker database.
   - `supabase db push`: Compares local `supabase/migrations/` against the **remote** database's `schema_migrations` table and applies missing migrations.
   - `supabase migration repair <version> --status applied|reverted [--local|--linked]`: Updates `supabase_migrations.schema_migrations` **without executing SQL**.
3. **Manual `INSERT` vs `supabase migration repair` (`VERIFIED`):**
   - Manually inserting into `supabase_migrations.schema_migrations` is **unsupported/unsafe** compared to `supabase migration repair`, because schema columns/constraints in `supabase_migrations.schema_migrations` can vary across CLI versions. Using `supabase migration repair <version> --status applied` is the supported mechanism.
4. **Duplicate Timestamps (`UNRESOLVED` / `RISK`):**
   - Because `schema_migrations` keys on the numeric `version` prefix, **8 duplicate timestamp prefixes** in `supabase/migrations/` create ambiguity/collision risk in `schema_migrations` tracking. Exact CLI collision handling for duplicate prefixes on the installed version is **UNRESOLVED** and must be tested on a disposable local DB.
5. **Baseline Outside `supabase/migrations/` (`VERIFIED`):**
   - Placing a consolidated baseline outside `supabase/migrations/` (e.g., `supabase/baselines/develop_baseline.sql`) prevents `supabase db push` and `supabase migration up` from ever executing it against existing DEVELOP or Production databases.
6. **Clean Database Starting from Consolidated Schema (`VERIFIED`):**
   - A clean local database can be initialized with the consolidated baseline SQL, followed by marking the 118 historical migration versions as `applied` via `supabase migration repair` (or `db.migrations.schema_paths` if using declarative schemas), so future forward migrations apply cleanly.
7. **Existing DEVELOP & Production (`VERIFIED`):**
   - Existing environments continue receiving **only new forward migrations** added to `supabase/migrations/` with timestamps newer than `20260403000001`.

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase B: Supabase CLI Semantics | 90% | 0.5h (Verify exact CLI version & duplicate-timestamp behavior on disposable local DB) |
