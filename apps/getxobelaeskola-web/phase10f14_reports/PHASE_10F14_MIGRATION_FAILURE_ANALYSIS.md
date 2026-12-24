# PHASE 10F-14 — MIGRATION FAILURE ANALYSIS
- **Failure 1:** `supabase/config.toml` -> `StartConfigLoadError` (`CONFIGURATION_ERROR`).
- **Cause:** Supabase CLI 3.7.0 removed support for `[inbucket]` in `config.toml`, requiring `[local_smtp]`.
- **SQL Migration Failures:** **NOT TESTED** (blocked by `StartConfigLoadError`; no migrations were modified).
