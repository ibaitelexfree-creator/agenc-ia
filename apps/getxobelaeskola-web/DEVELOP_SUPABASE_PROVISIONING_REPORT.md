# DEVELOP SUPABASE PROVISIONING & ENVIRONMENT ISOLATION REPORT

**Project:** Getxo Bela Eskola (`agenc-ia` / `apps/getxobelaeskola-web`)  
**Branch:** `develop` (HEAD: `814bdd41232830c5a4e7b12b59f15593224b3679`)  
**Status:** **BLOCKED ON CLOUD & VPS AUTHORIZATION** (Pre-flight, Migration Audit, Seed Manifest, and `.env.develop` Template Complete)

---

## 1. Progress Tracking

| Workstream | Completion | Status |
|---|---:|---|
| Supabase project provisioning | 0% | **Blocked** — Requires manual creation in Supabase Dashboard (org/plan/billing confirmation) |
| Migration validation and replay | 50% | **Audit complete** (121 migrations, duplicate `20240101000003` resolved); execution pending new project |
| Selected seeds | 50% | **Manifest complete** (all 14 files verified clean of PII/prod refs); execution pending new project |
| Auth and storage | 0% | Pending new Supabase project |
| External integration isolation | 100% | Disabled-by-default `.env.develop` configuration specified |
| VPS environment provisioning | 50% | Template, `chmod 600` procedure, and safe validation script ready; VPS write requires authorization |
| DEVELOP deployment | 0% | Blocked on `../.env.develop` |
| Post-deployment validation | 0% | Blocked on deployment |

---

## 2. Phase A — Independent Supabase Project Creation (Manual Steps Required)

Antigravity does not have authorized Supabase organization/billing access to create a cloud project. Create it manually:

1. Log in to **Supabase Dashboard** → Select your organization → **New Project**.
2. **Name:** `getxobelaeskola-develop`
3. **Plan:** Free tier (or Pro if required by your org).
4. **Region:** Same region as production (e.g., `eu-west-1` / `eu-central-1`).
5. **Database Password:** Generate a strong random password (store in password manager; never commit).
6. Once created, record:
   - **Project Reference:** `<NEW_DEV_REF>` (must NOT be `xbledhifomblirxurtyv`)
   - **Project URL:** `https://<NEW_DEV_REF>.supabase.co`
   - **Anon Key** & **Service Role Key** (for `../.env.develop` on VPS only).

---

## 3. Phase B — Migration Audit & Duplicate Timestamp Resolution

- **Total Migrations:** 121 SQL files in `apps/getxobelaeskola-web/supabase/migrations/`.
- **Required Extensions:** `pgcrypto`, `postgis`, and `vector` (`pgvector`) — all supported on Supabase Postgres 17.
- **Storage Buckets:** Created via migrations (`20240523000000_bitacora_multimedia.sql`, `20240523000000_create_instructor_feedback...`, `20260222_add_bitacora_photos.sql`).
- **Shared Timestamp Prefixes:** `20240101000003` (2), `20240101000004` (2), `20240101000032` (2), `20240101000050` (2), `20240523000000` (13), `20260219000000` (2), `20260222000000` (4), and `20260222` (14, 8-digit prefix).
- **Duplicate Timestamp `20240101000003`:**
  - `20240101000003_academia_fase3_evaluacion.sql`: Creates `preguntas`, `evaluaciones`, `intentos_evaluacion`, `actividades`, `intentos_actividad`.
  - `20240101000003_fix_phase2_rls.sql`: Creates `INSERT` RLS policies on `progreso_alumno`, `habilidades_alumno`, `logros_alumno`, `certificados` (Phase 2 tables).
  - **Resolution:** Both files touch **completely disjoint tables** and have zero cross-dependencies. Supabase CLI sorts same-timestamp files lexicographically, which is **100% deterministic and safe**. Do not rename them.

---

## 4. Phase D — Complete 14-File Seed Dependency & Overlap Audit (`supabase/seeds/`)

All 14 files in `supabase/seeds/` were scanned: **0** contain `@` (emails) and **0** contain `xbledhifomblirxurtyv`.

| Filename | Tables Modified | Dependencies | Pos | Overlap | Idempotent? | Risk | Recommendation |
|---|---|---|---|---|---|---|---|
| `FINAL_SEED_CURSO1.sql` | `niveles_formacion`, `cursos`, `modulos`, `unidades_didacticas`, `preguntas` | None | 1 | Supersedes `001_*`, `002_curso1_*`, `003_preguntas_*`, `001..004_questions_part*` | **Yes** (`ON CONFLICT` + scoped `DELETE`) | Low | **INCLUDE (Pos 1)** |
| `004_skills_catalog.sql` | `public.skills`, `public.skill_unlock_rules` | None | 2 | None | **No** (no `ON CONFLICT` / `DELETE`) | Med (run once) | **INCLUDE (Pos 2)** |
| `005_logros_catalog_v2.sql` | `public.logros` | None | 3 | Supersedes `005_logros_catalog.sql` | **Yes** (`DELETE FROM public.logros` + `ON CONFLICT`) | Low (fresh DB) | **INCLUDE (Pos 3)** |
| `002_evaluaciones_containers.sql` | `public.evaluaciones` | `cursos`, `modulos`, `unidades_didacticas` | 4 | None | **Yes** (`ON CONFLICT`) | Low | **INCLUDE (Pos 4)** |
| `004_evaluaciones_curso1.sql` | `public.evaluaciones`, `public.actividades` | `cursos`, `unidades_didacticas` | 5 | None | **Yes** (`ON CONFLICT`) | Low | **INCLUDE (Pos 5)** |
| `001_curso_iniciacion.sql` | `cursos`, `modulos`, `unidades_didacticas` | `niveles_formacion` | — | Covered by `FINAL_SEED_CURSO1.sql` | No | High (dup) | **EXCLUDE** |
| `001b_curso1_unidades_restantes.sql` | `public.modulos`, `unidades_didacticas` | `cursos` | — | Covered by `FINAL_SEED_CURSO1.sql` | Yes (`ON CONFLICT`) | Med (redundant) | **EXCLUDE** |
| `002_curso1_structure.sql` | `unidades_didacticas`, `modulos` | `cursos` | — | Covered by `FINAL_SEED_CURSO1.sql` | Yes (`ON CONFLICT`) | Med (redundant) | **EXCLUDE** |
| `003_preguntas_curso1.sql` | `preguntas` (200 rows) | `unidades_didacticas` | — | Covered by `FINAL_SEED_CURSO1.sql` | No | High (dup) | **EXCLUDE** |
| `001_questions_part1.sql` | `public.preguntas` (68 rows) | `unidades_didacticas` | — | Redundant with `FINAL_SEED_CURSO1.sql` | Yes (scoped `DELETE`) | Low (redundant) | **EXCLUDE** |
| `002_questions_part2.sql` | `public.preguntas` (52 rows) | `unidades_didacticas` | — | Redundant with `FINAL_SEED_CURSO1.sql` | Yes (scoped `DELETE`) | Low (redundant) | **EXCLUDE** |
| `003_questions_part3.sql` | `public.preguntas` (40 rows) | `unidades_didacticas` | — | Redundant with `FINAL_SEED_CURSO1.sql` | Yes (scoped `DELETE`) | Low (redundant) | **EXCLUDE** |
| `004_questions_part4.sql` | `public.preguntas` (40 rows) | `unidades_didacticas` | — | Redundant with `FINAL_SEED_CURSO1.sql` | Yes (scoped `DELETE`) | Low (redundant) | **EXCLUDE** |
| `005_logros_catalog.sql` | `public.logros` | None | — | Superseded by `005_logros_catalog_v2.sql` | Yes (`ON CONFLICT`) | Med (stale) | **EXCLUDE** |

- **Definitive Allowlist & Execution Order:** (1) `FINAL_SEED_CURSO1.sql` → (2) `004_skills_catalog.sql` → (3) `005_logros_catalog_v2.sql` → (4) `002_evaluaciones_containers.sql` → (5) `004_evaluaciones_curso1.sql`.
- **Expected Record Counts:** `FINAL_SEED_CURSO1.sql` inserts **200** `preguntas` (same 200 total as `001..004_questions_part*.sql` = 68+52+40+40, and `003_preguntas_curso1.sql` = 200).
- **Manual Corrections Required:** None on a fresh DEVELOP DB (run `004_skills_catalog.sql` only once).

---

## 5. Phase E & F — Auth, Storage & Disabled External Integrations

- **Auth (in new Supabase Dashboard):**
  - Site URL: `https://develop.controlmanager.cloud`
  - Redirect URLs: `https://develop.controlmanager.cloud/**`
- **Disabled External Integrations in DEVELOP:**
  - **Stripe:** Omit `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` (or use `sk_test_...` / `pk_test_...` only when testing payments).
  - **Resend / Email:** Omit `RESEND_API_KEY` so no real outbound emails are sent.
  - **Notion:** Set `NOTION_M2M_ENABLED=false` and omit `NOTION_TOKEN` / `NOTION_M2M_SECRET`.
  - **Google Calendar / AI / Firebase / IoT:** Omit `GOOGLE_PRIVATE_KEY`, `GOOGLE_API_KEY`, `OPENAI_API_KEY`, `FIREBASE_*`, `IOT_API_KEY`.

---

## 6. Phase G — VPS `../.env.develop` Template & Safe Validation

Create `../.env.develop` on the VPS (regular file, **not** a symlink, `chmod 600`):

```dotenv
# Core Supabase (NEW DEVELOP PROJECT ONLY)
NEXT_PUBLIC_SUPABASE_URL=https://<NEW_DEV_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<NEW_DEV_ANON_KEY>
SUPABASE_SERVICE_ROLE_KEY=<NEW_DEV_SERVICE_ROLE_KEY>

# App URL
NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud

# Isolated Internal Secrets (generate with: openssl rand -hex 32)
CRON_SECRET=<RANDOM_32_BYTE_HEX>
INTERNAL_API_SECRET=<RANDOM_32_BYTE_HEX>

# Disabled External Integrations
NOTION_M2M_ENABLED=false
```

**Safe Key-Presence Validation (run on VPS without printing values):**
```bash
for k in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY NEXT_PUBLIC_APP_URL CRON_SECRET INTERNAL_API_SECRET; do
  grep -qE "^${k}=.+" ../.env.develop && echo "OK: $k" || echo "MISSING: $k"
done
```
