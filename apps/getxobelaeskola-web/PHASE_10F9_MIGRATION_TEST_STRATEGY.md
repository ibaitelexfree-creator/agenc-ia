# PHASE 10F-9 — MIGRATION TEST STRATEGY

1. Spin up an isolated disposable Supabase instance.
2. Apply all 116 migrations in deterministic order.
3. Verify table counts, 93 functions, 259 RLS policies, and 3 storage buckets.
4. Run integration tests against synthetic data.
