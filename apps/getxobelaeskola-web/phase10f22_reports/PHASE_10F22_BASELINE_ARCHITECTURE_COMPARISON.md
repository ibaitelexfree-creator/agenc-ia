# PHASE 10F-22: BASELINE ARCHITECTURE COMPARISON

**Scope:** Evaluation of baseline architectures that preserve all 118 historical migrations unchanged.  
**Recommendation:** **Option A (Consolidated baseline outside `supabase/migrations/` + `supabase migration repair` for fresh DEVELOP)** is recommended.

## 1. Architecture Comparison Matrix (0.0 – 10.0)
| Criterion | A: Consolidated Baseline Outside `migrations/` | B: Dedicated Fresh-Install Init Script (No CLI Tracking) | C: Separate Migration Dir / Isolated Project Config | D: Official `supabase db pull` Baseline (Truncate History) |
| --- | --- | --- | --- | --- |
| Production Safety | **9.5** | 9.0 | 8.5 | 2.0 (if run on Prod) |
| Historical Migration Compatibility | **9.5** | 7.0 | 6.0 | 1.0 (wipes history) |
| Fresh Installation Reproducibility | **9.5** | 9.0 | 8.5 | 9.0 |
| CLI Compatibility | **9.0** | 4.0 | 7.5 | 9.5 |
| Auditability | **9.0** | 8.0 | 7.0 | 5.0 |
| Maintenance Simplicity | **8.5** | 7.5 | 5.5 | 8.0 |
| Implementation Risk (higher = lower risk) | **9.0** | 8.5 | 6.5 | 3.0 |

## 2. Rationale
- **Option A** keeps `supabase/migrations/` (all 118 files) 100% untouched, never risks Production, and integrates with `supabase migration up` for future forward migrations once `schema_migrations` is synced via `supabase migration repair`.
- **Option D** (`TRUNCATE schema_migrations` + `db pull`) is unacceptable because it destroys historical migration tracking.

## 3. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase C: Baseline Architecture Comparison | 100% | 0.0h |
