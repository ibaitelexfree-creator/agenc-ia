# Phase 33M-28 Migration Reproducibility

- **Status**: **PARTIAL / NOT VERIFIED** for clean-install from an empty Supabase DB.
- **Evidence**:
  - `20260404000000_phase33m_security_remediation.sql` and `20260404000001_phase33m27_multitenancy_and_leaderboard_closure.sql` replayed cleanly on `getxo_sec_test` (exit code 0).
  - No disposable clean Supabase-initialized database exists in `getxo-sec-test` (`postgres`, `template0`, `template1` lack `auth` schema and base tables), and creating/deleting databases or containers is prohibited in this phase.
- **Remaining Action**: Replay full migration chain on an ephemeral clean Supabase DB in CI (~1.0h).
