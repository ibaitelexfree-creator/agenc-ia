# Phase 33M-28 Tenant Isolation Evidence

- **Two-Tenant Fixture**: Tenant A (`11111111-1111-1111-1111-111111111111`, User A `aaaaaaaa-...`) and Tenant B (`22222222-2222-2222-2222-222222222222`, User B `bbbbbbbb-...`) in `getxo_sec_test` (rolled back).
- **Results**:
  - `profiles` SELECT own tenant: `1` row (PASS).
  - `profiles` SELECT cross-tenant: `0` rows (PASS).
  - `public.get_leaderboard(50)`: Returned only Tenant A's `anonymous` (`id: NULL`, `nombre: 'Navegante Anónimo'`) and `public` entries; Tenant B excluded (PASS).
  - `profiles.tenant_id` tampering: Blocked (`permission denied for table profiles`) (PASS).
  - `anon` role on `profiles`: Blocked (`permission denied for table profiles`) (PASS).
  - `horas_navegacion` as `authenticated`: `permission denied for table horas_navegacion` (no table-level `SELECT`/`INSERT` grant to `authenticated`).
