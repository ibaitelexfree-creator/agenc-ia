# Database Inventory — Mission 08

- **Total Tables:** 80 tables across `supabase/migrations/` (all 80 have `ENABLE ROW LEVEL SECURITY`).
- **Total Views:** 1 view (`public.esquema_cursos` in `20240101000032_refactor_progress_calculation.sql`), remediated to `security_invoker = true`.
- **Total `SECURITY DEFINER` Functions/Triggers:** ~50+ across `supabase/migrations/`.

## Key Sensitive Data Domains
| Domain | Tables | Sensitivity |
| :--- | :--- | :--- |
| **Payments & Billing** | `subscriptions`, `processed_webhook_events`, `stripe_audit_logs`, `financial_edit_history`, `bonos_usuario`, `movimientos_bono` | **CRITICAL** (Financial & webhook integrity) |
| **PII & User Accounts** | `profiles`, `legal_consents`, `user_devices`, `mensajes_contacto` | **HIGH** (Email, phone, `fcm_token`, `stripe_customer_id`) |
| **Enrollments & Bookings** | `inscripciones`, `ediciones_curso`, `reservas_alquiler`, `reserva_experiencias` | **HIGH** (Capacity, payment status) |
| **Academy & Evaluations** | `progreso_alumno`, `evaluaciones`, `intentos_evaluacion`, `preguntas`, `certificados`, `student_skills`, `logros_alumno` | **MEDIUM** (Grades, XP, certificates) |
| **Logbook & Fleet** | `horas_navegacion`, `bitacora_personal`, `boats`, `maintenance_logs`, `sessions`, `session_edits` | **MEDIUM** (Audit trail, operational data) |
