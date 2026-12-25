# PHASE 33 — APPLICATION ACCESS-PATTERN AUDIT

**Date:** 2026-12-22

| File | Lines | Operation | Context | Role | Ownership / RLS | Required Privilege |
|---|---|---|---|---|---|---|
| `src/app/api/academy/leaderboard/settings/route.ts` | 31 | `SELECT`/`UPDATE` | API | `authenticated` | `auth.uid() = id` | `SELECT` (and `UPDATE` where needed) |
| `src/app/api/academy/leaderboard/route.ts` | 28, 73 | `SELECT` | API | `authenticated` | `auth.uid() = id` | `SELECT` |
| `src/app/api/admin/update-profile/route.ts` | 39 | `UPDATE` | API | `service_role`/admin | Admin/own | `UPDATE` |
| `mission08` Sections 2–5 | 160–289 | `SELECT` (`profiles`, `stripe_audit_logs`, `inscripciones`), `INSERT` (`legal_consents`, `session_edits`) | Test | `authenticated` | RLS enforced on all 5 tables | Minimum `SELECT`/`INSERT` per table |
