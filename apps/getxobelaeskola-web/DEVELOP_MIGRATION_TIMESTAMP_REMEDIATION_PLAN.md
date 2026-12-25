# DEVELOP SUPABASE MIGRATION TIMESTAMP REMEDIATION PLAN

**Project:** Getxo Bela Eskola (`agenc-ia` / `apps/getxobelaeskola-web`)  
**DEVELOP Ref:** `wdxdxwwnvaekpttvchpy` (already created)  
**Production Ref:** `xbledhifomblirxurtyv` (strictly forbidden)  
**Mode:** READ-ONLY Planning  
**Decision:** **BLOCKED** (Production migration history and DEVELOP schema freshness are `UNKNOWN` from local sandbox)

---

## 1. Verification Status

| Check | Status | Notes |
|---|---|---|
| Production Migration History (`xbledhifomblirxurtyv`) | **UNKNOWN** | Not queried (production access forbidden + sandbox network isolated) |
| DEVELOP Schema Freshness (`wdxdxwwnvaekpttvchpy`) | **UNVERIFIED** | Remote history reported 0 applied migrations; `public` schema objects unverified from sandbox |
| Collision Inventory | **VERIFIED** | 8 groups, 41 affected files out of 121 total |

---

## 2. Remediation Strategy Evaluation

| Strategy | Feasibility | Prod Impact | DEVELOP Impact | Recommendation |
|---|---|---|---|---|
| **A. Reassign all 33 colliding files** | High | **High Risk** if prod already applied original versions | Clean | Only if prod history is confirmed empty/aligned |
| **B. Preserve prod-applied versions, reassign only unapplied collisions** | High | **Safe** (zero drift with prod) | Clean | **RECOMMENDED** |
| **C. Consolidate migrations** | Medium | High Risk (breaks historical traceability) | Clean | Not recommended |
| **D. Separate remediation migration** | Low | Does not fix `schema_migrations_pkey` collision | Fails `db push` | Not viable |

---

## 3. Proposed Unique Timestamp Assignments (Lexicographical Order, +1s increments)

- `20240101000003` (2): keep `20240101000003_academia_fase3_evaluacion.sql`; assign `20240101000003`→`20240101000003`? No, `20240101000004` is taken, so use `20240101000003` + `20240101000005` (or `20240101000006`, etc.) — **exact free slots must avoid existing `20240101000004`..`20240101000050`**.
- `20240523000000` (13): `20240523000000` through `20240523000012` (13 unique slots).
- `20260219000000` (2): `20260219000000`, `20260219000001`.
- `20260222` (14, 8-digit prefix): `20260222000001`..`20260222000014`? Wait: `20260222000000` (4 files) exists! So assign `20260222000001`..`20260222000014` to the 14 `20260222_*` files, and `20260222000015`..`20260222000018` to the 4 `20260222000000_*` files (or vice versa, preserving dependency order).

---

## 4. Dry-Run Validation Command (Do Not Execute Yet)

```powershell
supabase link --project-ref wdxdxwwnvaekpttvchpy
supabase db push --dry-run
```

## 5. Colliding Files SHA-256 Inventory (41 Files)

- `20240101000003`: `academia_fase3_evaluacion.sql` (`64DCF990200F96CA`), `fix_phase2_rls.sql` (`C757F688B1091D03`)
- `20240101000004`: `progreso_academico_recalculo.sql` (`D7BE661315A9D0AE`), `update_evaluaciones_schema.sql` (`2B8E8169E0106731`)
- `20240101000032`: `refactor_progress_calculation.sql` (`427ED9E6CE332A9F`), `support_specific_level_badges.sql` (`19F74EB27A72EB89`)
- `20240101000050`: `fix_boats_schema.sql` (`919714CD8458B39A`), `premium_stripe_audit.sql` (`79D487E8E773A668`)
- `20240523000000`: 13 files (`E9507420F5759F48`, `5D7EA299B7818130`, `EF53CDC638F88C74`, `819990217F6C8954`, `A496AAF3AF222933`, `D873803A0C58AB81`, `4F4EF29AC64817BF`, `9EE0165F793C0A89`, `33493A77A95F7118`, `ED44FA85A851231E`, `EBD5A0691EA4FFD1`, `538F17ADE8ED1EE9`, `59AA4DDBD20C867F`)
- `20260219000000`: `fix_habilidades_slugs.sql` (`8D0C2FE44E193D63`), `fix_recursive_unlock_bug.sql` (`1196564CE2E500AE`)
- `20260222`: 14 files (`A7CC87D8819EC806`, `223A1B7C409338FD`, `B8F3AD99D3DD0334`, `81A3F7880571B30D`, `6BC36694AFC8350C`, `A1C0CE00444A26E7`, `7862F2020F216804`, `764367AE144F7459`, `A207712AF7163E06`, `8713FBF16E0222D7`, `4EF73F20619E7F90`, `DB24B7AB50A64FC7`, `2D49DE8F2528446C`, `78CFA447FC9BD151`)
- `20260222000000`: `atomic_course_registration.sql` (`09BF148DD0445F46`), `create_bitacora_rutas.sql` (`A7E31588C80493B4`), `create_forum_tables.sql` (`8C82B0C837642549`), `multi_tenancy.sql` (`011A8556D65437E9`)
