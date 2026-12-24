# PHASE 30 — ACADEMIC SCHEMA DEPENDENCY AUDIT

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

## 1. Checksums (SHA-256)
- `20240101000001_academia_fase1_niveles.sql`: `88DCE690118CC902EAE95443184FF68CAE19FC08C12D2E913C7B4072CAE99B84`
- `20240101000002_academia_fase2_progreso.sql`: `DE5B4D02B1309EAC0C690BBB3F21F42E86610B129BFB31E3BDEC4A9268E77363`
- `20240101000030_gamification_xp.sql`: `30422F5EB1E48A3BC1112CDB63C0568B8DF93BA656D1F5DAF31F6C7180174AD7`
- `mission08_rls_and_rpc_security.sql`: `6F54CC071EC21FCA50DF21B877BA3CDBC773C1C6902281DDE9DB9E8ECDFDC991`

## 2. Dependency Graph
```text
public.cursos (already exists)
  └── 20240101000001_academia_fase1_niveles.sql
        ├── public.niveles_formacion
        ├── public.modulos (FK -> cursos)
        └── public.unidades_didacticas (FK -> modulos)
              └── 20240101000002_academia_fase2_progreso.sql
                    ├── public.progreso_alumno (already exists)
                    ├── public.logros
                    ├── public.logros_alumno (FK -> profiles, logros)
                    └── public.certificados (FK -> profiles, niveles_formacion, cursos)
                          └── 20240101000030_gamification_xp.sql
                                └── tr_award_xp_achievement (ON public.logros_alumno)
```
