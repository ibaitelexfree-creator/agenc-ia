# API SECURITY MATRIX (KEY REMEDIATED & AUDITED ENDPOINTS)

All 136 `route.ts` files under `src/app/api/` were audited across 3 parallel security audit streams.

| Endpoint | Methods | Auth Requirement | Role / Ownership | Input Validation |
| :--- | :--- | :--- | :--- | :--- |
| `/api/admin/update-profile` | POST | `requireAdmin()` | Admin only; cannot self-demote | UUID `id`, role allowlist, bounded strings |
| `/api/admin/explorer` | GET | `requireAdmin()` | Admin only | `sanitizePostgrestFilter(q)` |
| `/api/admin/marketing/campaigns` | GET, POST | `requireAdmin()` | Admin only | Field allowlist on POST |
| `/api/admin/marketing/campaigns/[id]` | PATCH, DELETE | `requireAdmin()` | Admin only | UUID `id`, field allowlist on PATCH |
| `/api/admin/notion/*` | GET, POST | `requireAdmin()` | Admin only | `direction` allowlist |
| `/api/admin/delete-inscription` | POST | `requireAdmin()` | Admin only | UUID `id` |
| `/api/admin/update-inscription` | POST | `requireAdmin()` | Admin only | UUID `id` |
| `/api/admin/rentals/financials/update` | POST | `requireAdmin()` | Admin only | UUID `id`, column allowlist |
| `/api/admin/courses/list`, `list-staff`, `rentals/list`, `search-students` | GET | `requireInstructor()` | Instructor / Admin | `sanitizePostgrestFilter(q)` |
| `/api/notion/sync` | POST | `requireAdmin()` | Admin only | `mode` & `table` allowlists; no `exec()` |
| `/api/cron/check-alerts` | GET | `Bearer CRON_SECRET` | System (fail-closed) | `timingSafeEqualSecret`, `escapeHtml` |
| `/api/cron/process-newsletters` | POST | `Bearer CRON_SECRET` or Admin | System / Admin (fail-closed) | `timingSafeEqualSecret` |
| `/api/cron/weekly-challenge` | GET | `Bearer CRON_SECRET` | System (fail-closed) | `timingSafeEqualSecret` |
| `/api/email/send` | POST | `x-api-key` (`INTERNAL_API_SECRET`) or Staff | System / Staff (no fallback) | `timingSafeEqualSecret` |
| `/api/iot/wind` | POST | `x-api-key` (`IOT_API_KEY`) | IoT Sensor (no fallback) | `timingSafeEqualSecret`, finite numbers |
| `/api/ai/cache-demo` | POST | `requireAdmin()` | Admin only | `query` required |
| `/api/student/study-planner` | GET, POST, PUT, DELETE | `getUser()` | Owner (`user_id = user.id`) | Field allowlist on POST/PUT |
| `/api/peer-review` | GET, POST | `getUser()` | Non-owner (`alumno_id !== user.id`), `pendiente`, same module | `puntuacion` 0–100, module check |
| `/api/profile` | GET | `getUser()` | Owner or Admin | `user_id` ownership check |
| `/api/evaluation/history` | GET | `getUser()` | Owner or Instructor/Admin | `alumno_id` ownership check |
| `/api/logbook/upload-track` | POST | `requireAuth()` | Owner | 5 MB limit, UUID `sessionId` |
