# Phase 33M-29 Tenant Table Matrix (18 Tables)

| Table | `tenant_id` | RLS Enabled | Tenant-Scoped Policy? | Notes |
|---|---|---|---|---|
| `tenants` | `id` | Yes | Yes (`id = get_current_user_tenant_id()`) | Verified |
| `profiles` | Yes | Yes | Yes (`auth.uid() = id AND tenant_id = get_current_user_tenant_id()`) | Verified + `WITH CHECK` |
| `inscripciones` | Yes | Yes | Yes (`perfil_id = auth.uid() AND tenant_id = get_current_user_tenant_id()`) | Verified |
| `progreso_alumno` | Yes | Yes | Yes (`alumno_id = auth.uid() AND tenant_id = get_current_user_tenant_id()`) | Verified + `WITH CHECK` |
| `horas_navegacion` | Yes | Yes | Yes (`alumno_id = auth.uid() AND tenant_id = get_current_user_tenant_id()`) | Verified + `WITH CHECK` + `SELECT, INSERT` grants |
| `categorias`, `cursos`, `ediciones_curso`, `instructores` | Yes | Yes | Public catalog (`qual: true` for `SELECT`) | Catalog read-only |
| `certificados`, `habilidades_alumno`, `logros_alumno`, `sesion_asistentes` | Yes | Yes | User-scoped (`auth.uid() = alumno_id` / `usuario_id`) | User-owned |
| `embarcaciones`, `sesiones`, `session_edits` | Yes | Yes | Role-scoped (`admin`/`instructor`) | Staff-managed |
| `legal_consents`, `mensajes_contacto` | Yes | Yes | Insert-scoped / service-role | Append/admin |
