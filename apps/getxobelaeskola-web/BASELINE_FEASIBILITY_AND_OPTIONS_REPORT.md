# BASELINE FEASIBILITY AND OPTIONS REPORT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## Option Comparison (0.0 – 10.0)

| Criterion | A: Correct Original Sequence | B: Clean Bootstrap Migration | C: Verified Schema Baseline (Authorized Ref) | D: Immutable History + Forward Architecture |
|---|---|---|---|---|
| **Clean installation compatibility** | 7.5 (requires fixing 43 refs + 8 dup groups) | 7.0 (still hits `reservas_alquiler` & dup groups) | **9.5** | 4.0 (cannot fix #1/#3 on clean DB) |
| **Existing database compatibility** | 3.0 (rewrites applied history) | 6.0 | **8.5** (via `migration repair` after read-only audit) | 8.0 |
| **Migration history compatibility** | 2.5 | 5.5 | **8.0** | 8.5 |
| **Data integrity** | 9.0 | 9.0 | **9.5** | 9.0 |
| **Security implications** | 7.0 | 7.0 | **9.0** (preserves all RLS/SECURITY DEFINER fixes) | 5.0 |
| **Rollback complexity** | 4.0 | 6.0 | **7.5** | 8.0 |
| **Long-term maintainability** | 7.0 | 6.5 | **9.0** | 4.5 |
| **Overall Score** | **5.7 / 10.0** | **6.7 / 10.0** | **8.7 / 10.0 (Recommended)** | **6.7 / 10.0** |

## Conclusion

A **Verified Schema Baseline (Option C)** is **necessary** because `public.profiles` (41 refs) and `public.reservas_alquiler` (1 ref) are missing from the early migration sequence, and 8 duplicate timestamp groups exist.
