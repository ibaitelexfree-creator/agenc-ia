# PHASE 12A — DATA VOLUME AND CLASSIFICATION

- **Purpose:** Classify tables into categories A–J for DEVELOP clone planning.
- **Live Row Counts & Sizes:** **NOT TESTED** (no direct DB connection to production).
- **Classification:**
  - **A (Public editorial/content — INCLUDE after review):** `cursos`, `modulos`, `unidades_didacticas`, `niveles_formacion`, `habilidades`, `logros`.
  - **B (Application config/reference — INCLUDE after review):** `servicios_alquiler`, `embarcaciones`.
  - **D (User identity/profile — EXCLUDE):** `profiles`, `auth.users`, `user_devices`.
  - **E (Customer activity/booking/enrollment — EXCLUDE):** `inscripciones`, `reservas_alquiler`, `progreso_alumno`, `intentos_evaluacion`, `intentos_actividad`, `horas_navegacion`, `certificados`.
  - **F (Newsletter/contact — EXCLUDE):** `newsletter_subscriptions`, `mensajes_contacto`.
  - **G (Payments/billing — EXCLUDE):** `subscriptions`.
  - **H (Audit/logging — EXCLUDE):** `stripe_audit_logs`, `processed_webhook_events`, `token_usage`.
- **Status:** **PARTIAL** (no modifications made).
