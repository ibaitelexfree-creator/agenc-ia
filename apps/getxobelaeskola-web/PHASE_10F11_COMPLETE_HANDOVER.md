# PHASE 10F-11 — COMPLETE HANDOVER

**Date:** 2026-12-20 | **Decision:** PARTIAL PASS

---

# PHASE 10F-11 — EXECUTIVE REPORT

**Date:** 2026-12-20 | **Branch:** `develop` | **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Final Decision:** **PARTIAL PASS** (116-migration forensic inventory with SHA-256s complete; Strategy C hybrid repair plan selected; disposable reconstruction blocked until local Docker + Supabase CLI are available).

---

# PHASE 10F-11 — SUPABASE CLI FORENSICS

- **Installed CLI:** Not installed locally (`npx supabase --version` failed).
- **Documented Behaviour:** Supabase CLI expects `<14-digit-timestamp>_<name>.sql` (`YYYYMMDDHHMMSS`). Duplicate timestamps and 8-digit prefixes (`20260222_*`) cause version-key collisions or ordering ambiguity.

---

# PHASE 10F-11 — COMPLETE MIGRATION INVENTORY

Total: 116 files

| Filename | Timestamp | Len | Size | Dup | NonStd | SHA256 (12) |
|---|---|---:|---:|---|---|---|
| 20240101000000_fix_missing_cursos.sql | 20240101000000 | 14 | 1380 | NO | NO | 48BB75C3CC22 |
| 20240101000001_academia_fase1_niveles.sql | 20240101000001 | 14 | 7212 | NO | NO | 88DCE690118C |
| 20240101000002_academia_fase2_progreso.sql | 20240101000002 | 14 | 10828 | NO | NO | DE5B4D02B130 |
| 20240101000003_academia_fase3_evaluacion.sql | 20240101000003 | 14 | 11300 | YES | NO | 64DCF990200F |
| 20240101000003_fix_phase2_rls.sql | 20240101000003 | 14 | 1305 | YES | NO | C757F688B109 |
| 20240101000004_progreso_academico_recalculo.sql | 20240101000004 | 14 | 10313 | YES | NO | D7BE661315A9 |
| 20240101000004_update_evaluaciones_schema.sql | 20240101000004 | 14 | 3737 | YES | NO | 2B8E8169E010 |
| 20240101000005_desbloqueo_secuencial.sql | 20240101000005 | 14 | 10896 | NO | NO | 205755C8C8E2 |
| 20240101000006_hardening_desbloqueo.sql | 20240101000006 | 14 | 5499 | NO | NO | 29125043AD7B |
| 20240101000007_motor_habilidades.sql | 20240101000007 | 14 | 16397 | NO | NO | 5485A20105BF |
| 20240101000008_evaluaciones_cooldowns.sql | 20240101000008 | 14 | 1655 | NO | NO | 63E546A576DB |
| 20240101000009_motor_certificados.sql | 20240101000009 | 14 | 6547 | NO | NO | 16D453B22F84 |
| 20240101000010_habilidades_alumno.sql | 20240101000010 | 14 | 149 | NO | NO | 8B945A005F6F |
| 20240101000011_intentos_ultima_actividad.sql | 20240101000011 | 14 | 1191 | NO | NO | CD5F43EE70A4 |
| 20240101000012_student_skills_system.sql | 20240101000012 | 14 | 4321 | NO | NO | 9593DBD7F9D0 |
| 20240101000013_fix_evaluacion_race_conditions.sql | 20240101000013 | 14 | 369 | NO | NO | D58FF42BCB58 |
| 20240101000014_fix_skills_system.sql | 20240101000014 | 14 | 3843 | NO | NO | FAA1190714EF |
| 20240101000015_motor_logros.sql | 20240101000015 | 14 | 5608 | NO | NO | 651AB2190569 |
| 20240101000016_motor_certificados.sql | 20240101000016 | 14 | 7613 | NO | NO | DB4B9331B755 |
| 20240101000017_bloqueo_recursivo.sql | 20240101000017 | 14 | 2939 | NO | NO | 5A1615A02638 |
| 20240101000018_tracking_accesos_logros.sql | 20240101000018 | 14 | 16160 | NO | NO | 8CDC618BD601 |
| 20240101000019_bitacora_personal.sql | 20240101000019 | 14 | 1442 | NO | NO | E0817A95DC24 |
| 20240101000020_dashboard_helpers.sql | 20240101000020 | 14 | 1836 | NO | NO | 43BE604EC20C |
| 20240101000021_mejor_puntuacion_progreso.sql | 20240101000021 | 14 | 9929 | NO | NO | 954FF1C6BFC5 |
| 20240101000022_legal_consents.sql | 20240101000022 | 14 | 1179 | NO | NO | 02AFEFD4DBCF |
| 20240101000023_motor_logros_completo.sql | 20240101000023 | 14 | 17515 | NO | NO | 403C96FB4BED |
| 20240101000024_certificados_distinciones.sql | 20240101000024 | 14 | 3532 | NO | NO | DB0F9CFD5873 |
| 20240101000025_refactor_motor_certificados.sql | 20240101000025 | 14 | 8428 | NO | NO | 834E6956D22C |
| 20240101000026_security_hardening.sql | 20240101000026 | 14 | 2592 | NO | NO | CFC744EEA4EB |
| 20240101000027_hardening_concurrencia.sql | 20240101000027 | 14 | 3328 | NO | NO | 92E44A3212F6 |
| 20240101000028_fix_desbloqueo_transversal.sql | 20240101000028 | 14 | 6088 | NO | NO | 67818EAA9526 |
| 20240101000029_smart_unlock_rpc.sql | 20240101000029 | 14 | 6521 | NO | NO | 3E4DB7397B37 |
| 20240101000030_gamification_xp.sql | 20240101000030 | 14 | 2159 | NO | NO | 30422F5EB1E4 |
| 20240101000031_hardening_pago_obligatorio.sql | 20240101000031 | 14 | 3801 | NO | NO | EEB02AE597EF |
| 20240101000032_refactor_progress_calculation.sql | 20240101000032 | 14 | 9940 | YES | NO | 427ED9E6CE33 |
| 20240101000032_support_specific_level_badges.sql | 20240101000032 | 14 | 7965 | YES | NO | 19F74EB27A72 |
| 20240101000033_gamification_support.sql | 20240101000033 | 14 | 563 | NO | NO | A8B85AF6F4F8 |
| 20240101000034_evaluaciones_unique.sql | 20240101000034 | 14 | 178 | NO | NO | 5B1E5BBA8815 |
| 20240101000035_add_membership_support.sql | 20240101000035 | 14 | 639 | NO | NO | 6135860BBBE6 |
| 20240101000036_add_stripe_product_ids.sql | 20240101000036 | 14 | 213 | NO | NO | E034404E771F |
| 20240101000037_robust_stripe_system.sql | 20240101000037 | 14 | 2134 | NO | NO | A7F220C6B1C6 |
| 20240101000038_robust_courses_rentals.sql | 20240101000038 | 14 | 910 | NO | NO | 44B6E23CC45A |
| 20240101000039_link_services_to_fleet.sql | 20240101000039 | 14 | 1308 | NO | NO | A6642A224D09 |
| 20240101000040_marketing_automation.sql | 20240101000040 | 14 | 1833 | NO | NO | B1E46FB3042B |
| 20240101000041_daily_challenges.sql | 20240101000041 | 14 | 5059 | NO | NO | FD434D757B1D |
| 20240101000042_mapa_experiencia.sql | 20240101000042 | 14 | 877 | NO | NO | F89C2F34FFB4 |
| 20240101000043_track_coupons.sql | 20240101000043 | 14 | 529 | NO | NO | F0CB4067A581 |
| 20240101000044_gpx_support.sql | 20240101000044 | 14 | 356 | NO | NO | 8F0081913DA3 |
| 20240101000045_add_fecha_pago.sql | 20240101000045 | 14 | 303 | NO | NO | E045C035BAF7 |
| 20240101000046_add_google_event_id.sql | 20240101000046 | 14 | 136 | NO | NO | 8315CEB9F1C8 |
| 20240101000047_create_boats.sql | 20240101000047 | 14 | 1887 | NO | NO | 1935F21F4574 |
| 20240101000048_create_maintenance_logs.sql | 20240101000048 | 14 | 2371 | NO | NO | 6970E1111567 |
| 20240101000049_create_sessions.sql | 20240101000049 | 14 | 2779 | NO | NO | B80B0BA57D2B |
| 20240101000050_fix_boats_schema.sql | 20240101000050 | 14 | 711 | YES | NO | 919714CD8458 |
| 20240101000050_premium_stripe_audit.sql | 20240101000050 | 14 | 3293 | YES | NO | 79D487E8E773 |
| 20240101000051_seed_boats.sql | 20240101000051 | 14 | 1552 | NO | NO | 57009E22B470 |
| 20240101000052_seed_sessions.sql | 20240101000052 | 14 | 2331 | NO | NO | A6063BF282F2 |
| 20240101000053_create_session_edits.sql | 20240101000053 | 14 | 1025 | NO | NO | ABC7CD8BD318 |
| 20240101000054_financial_edit_history.sql | 20240101000054 | 14 | 1101 | NO | NO | 2B8F6FE2BA24 |
| 20240101000055_add_curso_id_to_inscripciones.sql | 20240101000055 | 14 | 499 | NO | NO | 08E469173B87 |
| 20240101000056_fix_dashboard_crash.sql | 20240101000056 | 14 | 2082 | NO | NO | 5F0FBF4A4050 |
| 20240101000057_add_fcm_token_to_profiles.sql | 20240101000057 | 14 | 294 | NO | NO | 9B4A1417CCE2 |
| 20240101000058_consolidated_fix.sql | 20240101000058 | 14 | 1768 | NO | NO | DFE084C7FD5E |
| 20240101000059_experiencias.sql | 20240101000059 | 14 | 3725 | NO | NO | 76797B8BE5CC |
| 20240101000060_seed_experiencias.sql | 20240101000060 | 14 | 4335 | NO | NO | 88DE98689D3D |
| 20240101000061_peer_reviews.sql | 20240101000061 | 14 | 2457 | NO | NO | 3B9916BCBE46 |
| 20240324000000_weekly_challenges.sql | 20240324000000 | 14 | 10387 | NO | NO | 3A85F396F975 |
| 20240522000001_enhance_logbook.sql | 20240522000001 | 14 | 307 | NO | NO | 658CD6518BFE |
| 20240523_feedback_system.sql | 20240523 | 8 | 5306 | NO | YES | A446A95B7712 |
| 20240523000000_add_badges_and_update_logic.sql | 20240523000000 | 14 | 10384 | YES | NO | E9507420F575 |
| 20240523000000_add_onboarding.sql | 20240523000000 | 14 | 676 | YES | NO | 5D7EA299B781 |
| 20240523000000_add_ripa_quiz.sql | 20240523000000 | 14 | 38955 | YES | NO | EF53CDC638F8 |
| 20240523000000_bitacora_multimedia.sql | 20240523000000 | 14 | 3425 | YES | NO | 819990217F6C |
| 20240523000000_create_instructor_feedback.sql | 20240523000000 | 14 | 1595 | YES | NO | A496AAF3AF22 |
| 20240523000000_create_user_devices.sql | 20240523000000 | 14 | 818 | YES | NO | D873803A0C58 |
| 20240523000000_gamification_badges.sql | 20240523000000 | 14 | 6460 | YES | NO | 4F4EF29AC648 |
| 20240523000000_interactive_missions.sql | 20240523000000 | 14 | 5968 | YES | NO | 9EE0165F793C |
| 20240523000000_iot_wind.sql | 20240523000000 | 14 | 963 | YES | NO | 33493A77A95F |
| 20240523000000_multiplayer_regatta.sql | 20240523000000 | 14 | 1733 | YES | NO | ED44FA85A851 |
| 20240523000000_srs_system.sql | 20240523000000 | 14 | 1570 | YES | NO | EBD5A0691EA4 |
| 20240523000000_study_planner.sql | 20240523000000 | 14 | 1466 | YES | NO | 538F17ADE8ED |
| 20240523000000_update_bitacora_logbook.sql | 20240523000000 | 14 | 581 | YES | NO | 59AA4DDBD20C |
| 20240624000000_create_micro_lecciones.sql | 20240624000000 | 14 | 1922 | NO | NO | 5669312E945A |
| 20250223000000_atomic_enrollment.sql | 20250223000000 | 14 | 6982 | NO | NO | 977DD6572D44 |
| 20250224000000_multitenancy_enforcement.sql | 20250224000000 | 14 | 7503 | NO | NO | 34B89B01D2AE |
| 20260217210508_remote_schema.sql | 20260217210508 | 14 | 0 | NO | NO | E3B0C44298FC |
| 20260218203000_weather_history.sql | 20260218203000 | 14 | 922 | NO | NO | D89775545D02 |
| 20260219000000_fix_habilidades_slugs.sql | 20260219000000 | 14 | 10725 | YES | NO | 8D0C2FE44E19 |
| 20260219000000_fix_recursive_unlock_bug.sql | 20260219000000 | 14 | 2684 | YES | NO | 1196564CE2E5 |
| 20260220_create_bonos_system.sql | 20260220 | 8 | 4583 | NO | YES | 0FF929A06BE3 |
| 20260221_platform_redesign.sql | 20260221 | 8 | 10171 | NO | YES | 08D6BB85B311 |
| 20260222_add_bitacora_photos.sql | 20260222 | 8 | 1439 | YES | YES | A7CC87D8819E |
| 20260222_add_image_to_bonos.sql | 20260222 | 8 | 783 | YES | YES | 223A1B7C4093 |
| 20260222_gis_logbook.sql | 20260222 | 8 | 2502 | YES | YES | B8F3AD99D3DD |
| 20260222_leaderboard.sql | 20260222 | 8 | 869 | YES | YES | 81A3F7880571 |
| 20260222_leaderboard_system.sql | 20260222 | 8 | 1561 | YES | YES | 6BC36694AFC8 |
| 20260222_mochila_dudas.sql | 20260222 | 8 | 1225 | YES | YES | A1C0CE00444A |
| 20260222_mochila_errores.sql | 20260222 | 8 | 1218 | YES | YES | 7862F2020F21 |
| 20260222_module_qa_system.sql | 20260222 | 8 | 7535 | YES | YES | 764367AE144F |
| 20260222_peer_review_system.sql | 20260222 | 8 | 4770 | YES | YES | A207712AF716 |
| 20260222_regatta_multiplayer.sql | 20260222 | 8 | 1663 | YES | YES | 8713FBF16E02 |
| 20260222_semantic_cache.sql | 20260222 | 8 | 1265 | YES | YES | 4EF73F20619E |
| 20260222_srs_system.sql | 20260222 | 8 | 5642 | YES | YES | DB24B7AB50A6 |
| 20260222_study_planner.sql | 20260222 | 8 | 2615 | YES | YES | 2D49DE8F2528 |
| 20260222_token_metering.sql | 20260222 | 8 | 966 | YES | YES | 78CFA447FC9B |
| 20260222000000_atomic_course_registration.sql | 20260222000000 | 14 | 3531 | YES | NO | 09BF148DD044 |
| 20260222000000_create_bitacora_rutas.sql | 20260222000000 | 14 | 2060 | YES | NO | A7E31588C804 |
| 20260222000000_create_forum_tables.sql | 20260222000000 | 14 | 4435 | YES | NO | 8C82B0C83764 |
| 20260222000000_multi_tenancy.sql | 20260222000000 | 14 | 6927 | YES | NO | 011A8556D654 |
| 20260222120000_add_ripa_quiz.sql | 20260222120000 | 14 | 53692 | NO | NO | FB16F817E03E |
| 20260223000000_mission_progress.sql | 20260223000000 | 14 | 879 | NO | NO | 22364B82B33A |
| 20260325000000_public_profiles.sql | 20260325000000 | 14 | 1703 | NO | NO | 7CC47E72A0B5 |
| 20260326000000_photo_voting_system.sql | 20260326000000 | 14 | 5165 | NO | NO | F91ABC3B44ED |
| 20260401000000_security_remediation_rls.sql | 20260401000000 | 14 | 3353 | NO | NO | 41ABD869E26B |
| 20260401000001_security_remediation_rpc_and_integrity.sql | 20260401000001 | 14 | 5908 | NO | NO | 0635CA23DE7B |
| 20260402000000_mission13_db_remediation.sql | 20260402000000 | 14 | 10868 | NO | NO | 3E02BF616713 |

---

# PHASE 10F-11 — DUPLICATE GROUP ANALYSIS

8 duplicate timestamp groups across 116 migrations:
- `20240101000003` (2), `20240101000004` (2), `20240101000032` (2), `20240101000050` (2), `20240523000000` (13), `20260219000000` (2), `20260222` (14, 8-digit), `20260222000000` (4).
- **Total affected files:** 41 / 116.

---

# PHASE 10F-11 — MIGRATION DEPENDENCY ANALYSIS

- Academy, progress, evaluation, skills, rentals, forum, bitacora/GIS, and RLS remediation migrations have sequential dependencies; lexicographical ordering within duplicate timestamp groups is not guaranteed by `supabase_migrations.schema_migrations` primary key.

---

# PHASE 10F-11 — PHASE 11D DDL RECOVERY

- **Classification:** **E. Cannot be located** in the local repository.
- No production DB access was performed.

---

# PHASE 10F-11 — MIGRATION REPAIR STRATEGIES

- **Strategy A (Rename all 41 duplicate-timestamp files):** Score 6.5/10 (breaks alignment with production `schema_migrations` history).
- **Strategy B (Clean baseline for fresh DEVELOP):** Score 8.0/10 (fast for DEVELOP, preserves archive).
- **Strategy C (Hybrid — Recommended):** Score **9.0/10** — Preserve historical migrations untouched for production compatibility; generate/verify a clean baseline or deterministic sequence for fresh DEVELOP provisioning in a disposable instance first.

---

# PHASE 10F-11 — RECONSTRUCTION ENVIRONMENT

- **Node.js:** `v24.19.0` | **npm:** `11.17.0`
- **Docker daemon:** Not running | **Supabase CLI:** Not installed
- **Prerequisite:** Operator must start Docker Desktop and install/enable Supabase CLI before disposable reconstruction.

---

# PHASE 10F-11 — RECONSTRUCTION TEST PLAN

1. Start isolated local Docker + `supabase start`.
2. Run `supabase db reset` and capture any duplicate-version or SQL errors.
3. Query `information_schema.tables`, `pg_proc`, `pg_policies`, and `storage.buckets` to verify actual created objects.

---

# PHASE 10F-11 — SCHEMA VERIFICATION PLAN

- Distinguish static SQL statement counts (`104` `CREATE TABLE`, `93` `CREATE FUNCTION`, `259` `CREATE POLICY`, `3` `storage.buckets`) from actual post-migration `pg_catalog` / `information_schema` object counts.

---

# PHASE 10F-11 — DEVELOP READINESS

- **Status:** **BLOCKED** — Dedicated DEVELOP Supabase project, `.env` on `vps`, and disposable migration dry-run are required before DEVELOP deployment.

---

# PHASE 10F-11 — ENGINEERING ESTIMATES

- **Migration repair + disposable dry-run:** 1.5 h
- **DEVELOP Supabase provisioning + Auth/Storage:** 1.5 h
- **`.env` restoration + DEVELOP deploy + live verification:** 1.5 h
- **Lighthouse/CWV + external API profiling:** 1.75 h
- **Total Remaining:** **6.25 h**

---

# PHASE 10F-11 — PROJECT PROGRESS DASHBOARD

- **Historical Verified Baseline:** `78%`
- **Previously Declared Progress:** `87%`
- **Remaining Engineering Hours:** `6.25 h`
- **Production Certification:** `0%`

---

# PHASE 10F-11 — FINAL DECISION

**Decision:** **PARTIAL PASS**  
Forensic inventory of all 116 migrations and Strategy C hybrid repair plan are complete; disposable reconstruction cannot execute until Docker Desktop is running and Supabase CLI is available.

`NO PUSH. NO DEPLOY. NO REMOTE DATABASE ACCESS. NO MIGRATION EXECUTION. NO PRODUCTION CHANGES.`

