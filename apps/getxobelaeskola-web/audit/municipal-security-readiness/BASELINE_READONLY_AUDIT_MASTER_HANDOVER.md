# BASELINE READINESS MASTER HANDOVER

**Proyecto:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Rama:** `develop`  
**Fecha:** 2026-12-24  
**Decisión Final:** **PARTIAL** — Inventario local y aritmética `121` reconciliados al 100%, pero el diseño final del baseline está **bloqueado** hasta inspeccionar el esquema real de Production (`xbledhifomblirxurtyv`).

---

## 1. Totales Exactos Reconciliados

- **Archivos locales:** `121` (`121` SQL, `0` no SQL)
- **Versiones únicas:** `88` (`8` grupos duplicados)
- **APPLIED_MATCH:** `60`
- **DUPLICATE_UNAPPLIED:** `4`
- **UNAPPLIED_LOCAL:** `57`
- **Suma:** `60 + 4 + 57 = 121`
- **PRODUCTION_ONLY:** `3` (`20260315153235_create_mana_congelados_schema`, `20260315170000_missing_mana_tables`, `20260315170001_fix_reviews_schema`)

## 2. Resolución de Discrepancia (`121` vs `59 + 66`)

`59 + 66 = 125` era erróneo porque `20260217210508_remote_schema` sí existe localmente (`60` coincidentes, no `59`) y los archivos locales posteriores no aplicados son `57` (`57 + 4 = 61`, no `66`).

## 3. Avance y Siguiente Paso

- **Avance reportado (histórico no validado):** `45%` | **Horas restantes:** `3–5 h`
- **Siguiente paso:** Solicitar autorización para ejecutar las consultas `SELECT` de esquema en Production (`xbledhifomblirxurtyv`) documentadas en `PRODUCTION_SCHEMA_EVIDENCE_GAP.md`.
