# PHASE 28 — FAILURE AND RECOVERY REGISTER

**Mission:** Phase 28 — Core Schema Initialization, Security Remediation & Mission 08 Runtime Testing

---

## 1. Observed Runtime Failures

| ID | File / Stage | Error | Root Cause |
|---|---|---|---|
| `ERR-01` | `20240101000053` | `relation "public.sesiones" does not exist` | Resolved by executing `20240101000047` & `20240101000049` first |
| `ERR-02` | `20260401000000` | `function auth.role() does not exist` | `auth.role()` added to local compat layer; re-run hit non-idempotent `CREATE POLICY` |
| `ERR-03` | `20260401000001` | `function public.add_xp(uuid, integer) does not exist` | `20240101000030_gamification_xp.sql` not in minimal core |
| `ERR-04` | `20260402000000` | `relation "public.certificados" does not exist` | `20240101000009_motor_certificados.sql` not in minimal core |
| `ERR-05` | `mission08` Setup | `record "new" has no field "raw_user_meta_data"` | `auth.users` in local compat layer missing `raw_user_meta_data JSONB` |
