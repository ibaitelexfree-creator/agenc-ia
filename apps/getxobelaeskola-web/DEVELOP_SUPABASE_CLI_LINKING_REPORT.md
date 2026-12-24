# DEVELOP SUPABASE CLI LINKING & MIGRATION PREFLIGHT REPORT

**Project:** Getxo Bela Eskola (`agenc-ia` / `apps/getxobelaeskola-web`)  
**Branch:** `develop` (HEAD: `814bdd41232830c5a4e7b12b59f15593224b3679`)  
**Target DEVELOP Project:** `wdxdxwwnvaekpttvchpy` (`https://wdxdxwwnvaekpttvchpy.supabase.co`)  
**Forbidden Production Project:** `xbledhifomblirxurtyv`  
**Final Decision:** **BLOCKED** (Supabase CLI execution blocked in sandbox)

---

## 1. Phase A — Local Inspection Results

| Check | Result |
|---|---|
| Branch & HEAD | `develop` @ `814bdd41232830c5a4e7b12b59f15593224b3679` |
| `supabase/config.toml` | `project_id = "getxobelaeskola"` (local CLI config) |
| `supabase/.temp/` | Contains only `cli-latest` (no `project-ref` file; **not linked** to production or any remote project) |
| `supabase --version` | **BLOCKED** — `PermissionDenied: FileSystem.writeFile (C:\Users\User\.supabase\telemetry.json.tmp...)` (`EPERM`) |
| `supabase projects list` | **BLOCKED** — Same `EPERM` on `C:\Users\User\.supabase\telemetry.json.tmp...` + sandbox network isolation |

---

## 2. Phase B & C — Authentication, Linking & Verification

- **Status:** **BLOCKED** (cannot run `supabase link --project-ref wdxdxwwnvaekpttvchpy` from inside the sandbox).
- **No Production Link:** Confirmed `supabase/.temp/project-ref` does not exist.
- **Exact Commands for User Terminal:**
  ```powershell
  cd c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web
  supabase login
  supabase link --project-ref wdxdxwwnvaekpttvchpy
  supabase migration list
  ```

---

## 3. Phase D — Migration Preflight Summary (Read-Only)

- **Local Migrations:** **121** SQL files (`20240101000000_fix_missing_cursos.sql` to `20260404000002_phase33m29_horas_navegacion_grants.sql`).
- **Remote Migrations:** **0** (freshly created project `wdxdxwwnvaekpttvchpy`, pending `supabase migration list` verification).
- **Required Extensions:** `pgcrypto`, `postgis`, `vector` (`pgvector`) — all supported on Supabase Postgres 17.
- **Timestamp Collisions:** `20240101000003` (2), `20240101000004` (2), `20240101000032` (2), `20240101000050` (2), `20240523000000` (13), `20260219000000` (2), `20260222000000` (4), `20260222` (14). Disjoint tables; deterministic lexicographical order.
- **Execution:** **NOT EXECUTED** (`supabase db push` withheld per mission rules).

---

## 4. Phase E — Approved Seed Allowlist (Not Executed)

1. `FINAL_SEED_CURSO1.sql`
2. `004_skills_catalog.sql` *(run once only — not idempotent)*
3. `005_logros_catalog_v2.sql` *(contains `DELETE FROM public.logros` — fresh DB only)*
4. `002_evaluaciones_containers.sql`
5. `004_evaluaciones_curso1.sql`
