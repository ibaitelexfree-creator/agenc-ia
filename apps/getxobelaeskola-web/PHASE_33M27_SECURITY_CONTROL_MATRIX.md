# Phase 33M-27 Security Control Matrix

| Control / Workstream | Status | Score | Evidence | Remaining Risk | Remaining Action | Est. Hours |
|---|---|---|---|---|---|---|
| Leaderboard privacy (DB & API) | PASS | 9.5 | `get_leaderboard` tenant-scoped; both routes fail closed on `private`/`NULL`/unknown; 4/4 route tests pass | None local | Deploy to prod | 0h local |
| Profile column-level grants & priv escalation | PASS | 9.5 | `tenant_id` tampering blocked in runtime SQL test (`permission denied for table profiles`) | None local | Deploy to prod | 0h local |
| `prevent_profile_privilege_escalation()` | PASS | 9.5 | Uses `session_user` + `auth.uid() IS NULL` | None local | Deploy to prod | 0h local |
| Module counter trigger | PASS | 9.0 | `recalculate_modules_completed` & trigger present in `20260404000000` | Concurrency under heavy load not stress-tested | Optional load test | 0.5h |
| SECURITY DEFINER & RPC grants | PASS | 9.5 | `get_current_user_tenant_id` & `get_leaderboard` have fixed `search_path` and `authenticated`-only grants | None local | Deploy to prod | 0h local |
| Tenant schema / provisioning | PASS | 9.0 | `public.tenants` created, FK enforced, default tenant seeded | Multi-tenant onboarding UI not in scope | Product feature | 0h local |
| Tenant RLS & cross-tenant isolation | PASS | 9.5 | Runtime SQL test: Tenant A own=1, cross-tenant=0, `get_leaderboard` isolated, anon denied | None local | Deploy to prod | 0h local |
| Migration reproducibility | PARTIAL | 7.5 | Applied cleanly to `getxo_sec_test`; clean-DB replay not run (no disposable clean DB) | Clean-install ordering not tested | Test on clean ephemeral DB | 1.0h |
| Hardcoded secrets & tracked env files | PASS | 9.5 | Only `.env.example` tracked; 0 hardcoded secrets in `src/` & `scripts/` | Historical git commits not rewritten | Authorized prod rotation | 0h local |
| ESLint (modified files) | PASS | 10.0 | `npx eslint` on 4 modified files exited 0 | Repo-wide lint not run | Optional | 0h |
| TypeScript (`tsc --noEmit`) | PASS | 10.0 | `npx tsc --noEmit --incremental false` exited 0 | None | None | 0h |
| Production rollout / rotation / cert | NOT AUTHORIZED | N/A | Explicitly out of scope for local phase | Prod still unmigrated | Separate authorization | 8–16h |
