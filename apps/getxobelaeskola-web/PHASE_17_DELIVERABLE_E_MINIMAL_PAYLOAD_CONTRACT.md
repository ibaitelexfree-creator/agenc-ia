# PHASE 17 — DELIVERABLE E: MINIMAL EVENT PAYLOAD CONTRACT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20

---

## 1. Strict Allowlist Contract
- **Max Body Size:** `8192` bytes (`413 Payload Too Large` if exceeded).
- **Allowed `eventType`:** `db.record.changed`
- **Allowed `operation`:** `INSERT`, `UPDATE`, `DELETE`
- **Allowed `table`:** `actividades`, `cursos`, `embarcaciones`, `habilidades`, `instructores`, `profiles`, `reservas_alquiler`
- **Unexpected keys:** Rejected (`400 Bad Request`).

## 2. Field-Level Mapping
| Source table | Required / Allowed Notion fields | Sensitive fields excluded | Validation |
|---|---|---|---|
| `actividades` | `nombre`, `tipo`, `estado`, `fecha_inicio`, `fecha_fin` | Internal/PII | String <= 512, primitive types |
| `cursos` | `nombre`, `nivel`, `activo`, `precio`, `duracion_horas` | Internal | String <= 512, primitive types |
| `embarcaciones` | `nombre`, `tipo`, `estado`, `capacidad` | Internal | String <= 512, primitive types |
| `habilidades` | `nombre`, `categoria`, `nivel` | Internal | String <= 512, primitive types |
| `instructores` | `nombre_publico`, `especialidad`, `activo` | `dni`, `email`, `telefono` | String <= 512, primitive types |
| `profiles` | `rol`, `estado_membresia`, `activo` | `dni`, `email`, `telefono`, `direccion` | String <= 512, primitive types |
| `reservas_alquiler` | `embarcacion_id`, `fecha_inicio`, `fecha_fin`, `estado` | `stripe_*`, `email`, `telefono` | String <= 512, primitive types |
