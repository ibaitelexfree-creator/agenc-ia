# PHASE 10F-21: BASELINE STRATEGY DECISION

**Scope:** Evidence-based comparison of reconstruction strategies for fresh DEVELOP databases.  
**Decision:** **Option B (Consolidated Baseline for fresh DEVELOP while preserving historical migrations)** is strongly recommended. **Status: PROPOSAL ONLY — NOT IMPLEMENTED.**

## 1. Strategy Comparison Matrix (0.0 – 10.0)
| Criterion | Option A: Repair/Reorder Historical | Option B: Consolidated Fresh DEVELOP Baseline | Option C: Manual Replay Ignoring Errors |
| --- | --- | --- | --- |
| Historical Compatibility | 2.0 | **9.5** | 4.0 |
| Fresh-Install Reproducibility | 3.0 | **9.5** | 1.5 |
| Production Safety | 3.5 | **9.5** | 2.0 |
| Auditability | 4.0 | **9.0** | 1.0 |
| Maintenance Ease | 2.5 | **8.5** | 2.0 |
| Implementation Safety | 3.0 | **9.0** | 1.5 |

### Score Explanations
- **Option A (Repair/Reorder):** Fails on reproducibility (3.0) because 24 tables present in `canonical_schema.sql` do not exist in `supabase/migrations/` at all. Modifying 118 historical files risks breaking Production migration history (3.5).
- **Option B (Consolidated Baseline):** Preserves all 118 historical migrations untouched (9.5), provides a single deterministic starting point for fresh DEVELOP (9.5), and never touches Production (9.5).
- **Option C (Manual Replay Ignoring Errors):** Non-deterministic (1.5), masks silent failures, and produces broken/incomplete schemas.

## 2. Option B Design & Unresolved Questions
- **Baseline Location:** A dedicated, clearly separated directory (e.g., `supabase/baselines/develop_baseline.sql` or a dedicated fresh-init script) outside `supabase/migrations/` so `supabase db push` does not accidentally apply it to existing environments.
- **Single-File Feasibility:** One baseline can represent all 59 `public` tables, 15 functions, 16 triggers, 75 policies, and 61 FKs, **provided** non-public prerequisites (`auth.users`, `extensions.uuid_generate_v4()`, `supabase_functions.http_request`) exist in the target Supabase instance.
- **Seed/Reference Data:** Must be separated from DDL into a distinct `seed.sql` (not part of schema baseline).
- **CRITICAL UNRESOLVED QUESTION:** Do **not** assume inserting historical versions into `supabase_migrations.schema_migrations` is safe or supported. Exact Supabase CLI version semantics (`supabase migration repair` vs `schema_migrations` table structure) must be verified against authoritative Supabase CLI documentation/source and tested on a disposable local database in a separately authorized phase.
- **Existing Environments:** Existing DEVELOP and Production must continue receiving **only forward migrations** (`supabase/migrations/`).

## 3. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase D: Baseline Strategy Decision | 100% | 0.0h (Design) / 4.0–6.0h (Future Impl.) |
