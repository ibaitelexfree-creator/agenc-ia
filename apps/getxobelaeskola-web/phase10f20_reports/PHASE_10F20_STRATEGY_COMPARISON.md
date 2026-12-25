# PHASE 10F-20 — STRATEGY COMPARISON
| Architecture | Safety | Compat | Reprod | Maint | Complexity | Risk | Recommendation |
|---|---:|---:|---:|---:|---:|---:|---|
| A. Fix 118 historical files | 3 | 4 | 6 | 4 | 7 | 7 | Reject |
| B. **Separate `supabase/baseline/` + preserve history** | **9** | **9** | **10** | **9** | **4** | **2** | **RECOMMENDED** |
| C. Manual `psql` replay ignoring errors | 2 | 3 | 2 | 2 | 8 | 9 | Reject |
