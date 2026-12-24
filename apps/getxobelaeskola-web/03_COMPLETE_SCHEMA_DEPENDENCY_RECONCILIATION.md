# 03 — COMPLETE SCHEMA DEPENDENCY RECONCILIATION

**Phase:** 33M-8 (Technical Design Correction — STRICT READ-ONLY)

---

## 1. Four-Column Dependency Matrix (CATALOG VERIFIED + STATIC VERIFIED)

| Column | Exists in `getxo_sec_test`? | Historical Migration | App / RPC / Policy Usage | Required in Migration? |
|---|---|---|---|---|
| `modules_completed` | **NO** | `20260222_leaderboard_system.sql` | `academy/leaderboard`, `get_leaderboard()` | **YES** (`integer NOT NULL DEFAULT 0`) |
| `leaderboard_visibility` | **NO** | `20260222_leaderboard_system.sql` | `academy/leaderboard`, `settings`, `get_leaderboard()` | **YES** (`text NOT NULL DEFAULT 'private' CHECK (...)`) |
| `current_streak` | **NO** | `20260222_leaderboard.sql` | `academy/leaderboard`, `get_leaderboard()` | **YES** (`integer NOT NULL DEFAULT 0`) |
| `tenant_id` | **NO** | `20260222000000_multi_tenancy.sql` | `prevent_profile_privilege_escalation()` (Option C-v2) | **YES** (`uuid` nullable or FK to `tenants(id)` if multi-tenancy active) |

---

## 2. Corrected Migration Proposal (PROPOSED ONLY — NOT EXECUTED)
1. Add `leaderboard_visibility`, `modules_completed`, `current_streak`, and `tenant_id` (with `IF NOT EXISTS`).
2. Install `update_modules_completed()` + `trigger_update_modules_completed`.
3. Install `get_leaderboard(int)` RPC.
4. Run batched backfill (500–1000 rows/tx) for `modules_completed`.

**Final Design Decision:** **ACCEPTED — DESIGN ONLY** (Pending operator approval).
