# MIGRATION FILE LEVEL RECONCILIATION

**Proyecto:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Fecha:** 2026-12-24  

## 1. Totales Exactos Reconciliados

- **Total de archivos en `supabase/migrations/`:** `121`
- **Archivos SQL válidos:** `121`
- **Archivos no SQL / auxiliares:** `0`
- **Versiones únicas parseadas por Supabase CLI:** `88`
- **Grupos con prefijo/versión duplicado:** `8`
- **APPLIED_MATCH (coinciden versión y nombre con Production):** `60`
- **DUPLICATE_UNAPPLIED (misma versión que Production, distinto nombre):** `4`
- **UNAPPLIED_LOCAL (no presentes en Production):** `57`
- **Suma exacta:** `60 + 4 + 57 = 121` (cuadra 100%)
- **PRODUCTION_ONLY (en Production sin archivo local):** `3` (`20260315153235_create_mana_congelados_schema`, `20260315170000_missing_mana_tables`, `20260315170001_fix_reviews_schema`; nota: `20260217210508_remote_schema` sí coincide con el archivo local).

## 2. Resolución de la Discrepancia `121` vs `59 + 66 = 125`

El handover anterior afirmó `66` archivos no aplicados (`62 + 4`) e implicó `59` coincidentes (`59 + 66 = 125`), lo cual era incorrecto porque:
1. `20260217210508_remote_schema` sí tiene archivo local (`APPLIED_MATCH = 60`, no `59`).
2. Los archivos locales posteriores no aplicados son `57`, no `62` (`57 + 4 = 61` no aplicados locales, no `66`).
3. `60 + 4 + 57 = 121` archivos exactos.
