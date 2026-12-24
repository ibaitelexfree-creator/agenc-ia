# PHASE 10F-21: FUTURE VALIDATION PLAN (DESIGN ONLY)

**Scope:** Design of a disposable local validation procedure for the proposed Option B baseline.  
**Status:** **DESIGN ONLY — NOT EXECUTED.** Requires explicit authorization before any implementation or local database execution.

## 1. Disposable Local Validation Procedure
1. **Isolated Environment:** Spin up a clean, disposable local Supabase stack (`supabase start` in an isolated workspace/project) with zero connection to `xbledhifomblirxurtyv` or Production.
2. **Apply Baseline (Post-Authorization):** Execute the proposed baseline SQL against the clean local database.
3. **Catalog & Schema Comparison:**
   - Export normalized `pg_dump --schema-only --no-owner --no-privileges -n public` from the local DB.
   - Diff against `canonical_schema.sql` (normalizing whitespace/comment/ordering differences).
   - Verify exact counts: 59 tables, 59 PKs, 61 FKs, 33 Unique, 15 functions, 16 triggers, 56 RLS-enabled tables, 75 policies.
4. **Non-Public Schema & Grant Verification:**
   - Explicitly verify `auth`, `storage`, `extensions`, and `supabase_functions` dependencies.
   - Validate `GRANT`s and `SECURITY DEFINER` `search_path` behavior (which could not be verified from `canonical_schema.sql`).
5. **Seed Data & Application Tests:**
   - Apply separated seed/reference data.
   - Run application integration/E2E tests against the local DB.
6. **Historical Migration Integrity:**
   - Verify `git diff supabase/migrations/` is empty (all 118 historical migrations unchanged).
7. **Environment Isolation Proof:**
   - Prove DEVELOP/Production isolation separately via environment config and CI/CD audit (cannot be proven from `canonical_schema.sql`).

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase E: Future Validation Plan (Design) | 100% | 4.0–6.0h (Execution in future phase) |
