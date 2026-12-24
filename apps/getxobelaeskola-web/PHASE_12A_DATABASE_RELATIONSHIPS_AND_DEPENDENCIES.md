# PHASE 12A — DATABASE RELATIONSHIPS AND DEPENDENCIES

- **Purpose:** Document table relationships and application dependencies.
- **Findings:**
  - Application references confirmed in `src/` include: `cursos`, `intentos_actividad`, `intentos_evaluacion`, `modulos`, `profiles`, `sesion_asistentes`, `sesiones`, `token_usage`, `user_devices`, plus `servicios_alquiler` and `reservas_alquiler` (`perfil_id` -> `profiles`).
  - Live foreign-key graph from production catalog: **NOT TESTED**.
- **Status:** **PARTIAL** (no modifications made).
