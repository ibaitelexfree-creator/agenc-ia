# AUTHORIZATION MATRIX

| Role | Guard Function | Permitted Scope | Prohibited Scope |
| :--- | :--- | :--- | :--- |
| **Unauthenticated** | None (Public) | Public catalog (`courses`, `bonos`, `levels`), weather (`aemet`, `sea-state`), OAuth callback, contact/newsletter subscribe | Any `/api/admin/*`, `/api/student/*`, `/api/academy/*` (except public catalog), `/api/notion/*`, `/api/ai/*` |
| **Student / User** | `requireAuth()` / `getUser()` | Own profile, own enrollments, own study plans, own evaluations, own logbook, peer-review of other students' pending submissions | Modifying `rol`, viewing other users' profiles/history, accessing admin/instructor endpoints |
| **Instructor** | `requireInstructor()` | View course students, manage sessions/attendance, boat maintenance, student progress | Modifying user `rol` (`admin/update-profile`), deleting/updating payment inscriptions (`delete-inscription`, `update-inscription`), Notion sync, marketing campaigns |
| **Admin** | `requireAdmin()` | Full administrative operations, staff/role management (excluding self-demotion), financial updates, Notion sync, marketing campaigns, AI cache demo | Unvalidated mass assignment, audit log tampering |
| **Cron / IoT / Internal** | `timingSafeEqualSecret()` | Specific automated endpoints (`CRON_SECRET`, `IOT_API_KEY`, `INTERNAL_API_SECRET`) via `Authorization: Bearer` or `x-api-key` | Fail-open when env var is unset; URL `?key=`/`?secret=` parameters |
