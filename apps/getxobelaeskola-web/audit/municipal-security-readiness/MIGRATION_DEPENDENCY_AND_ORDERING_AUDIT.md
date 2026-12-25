# MIGRATION DEPENDENCY AND ORDERING AUDIT

**Proyecto:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Fecha:** 2026-12-24  

## 1. Defectos Confirmados de Ordenación (Análisis Estático)

| Objeto Referenciado | Migración que lo referencia | Migración que lo crea | Clasificación |
|---|---|---|---|
| `public.niveles_formacion` | `20240101000000_fix_missing_cursos.sql:7` | `20240101000001_academia_fase1_niveles.sql:6` | **DEFECTO CONFIRMADO** |
| `public.profiles` | `20240101000002_academia_fase2_progreso.sql:8` (41 refs totales) | `20260326000000_photo_voting_system.sql` | **DEFECTO CONFIRMADO** |
| `public.reservas_alquiler` | `20240101000054_financial_edit_history.sql:5` | Ninguna en las 121 migraciones | **DEFECTO CONFIRMADO** |

## 2. Dependencias de Bootstrap y Seguridad

- `auth.users` es provisto por GoTrue (`auth` schema), pero `public.profiles` es una tabla de aplicación que falta en el arranque inicial.
- Se detectaron `79` ocurrencias de `SECURITY DEFINER`, `25` archivos con `DROP` y `1` con `TRUNCATE` en la secuencia local.
