# 04 — G1–G5 APPLICATION PRIVILEGE REVALIDATION

**Phase:** 33M-8 (Technical Design Correction — STRICT READ-ONLY)
**Authorization:** **0/5 GRANTs executed.**

---

| Grant | Application Consumer | Actual DB Identity | Operation | RLS Policy | Required? | Decision |
|---|---|---|---|---|---|---|
| **G1** (`profiles` SELECT) | `requireAuth()` (own row); `academy/leaderboard` (migrating to RPC) | `authenticated` | `SELECT` | `Perfiles propios` (`auth.uid() = id`) | Scoped only | **REQUIRES MODIFICATION** (Use RPC for leaderboard; `SELECT` own row only) |
| **G2** (`legal_consents` INSERT) | `src/app/api/legal/consent/route.ts` | `authenticated` | `INSERT` | `Users can insert own legal_consents` | YES | **REQUIRED — WITH CONDITIONS** |
| **G3** (`stripe_audit_logs` SELECT) | `src/app/api/webhook/route.ts` | `service_role` | `INSERT`/`SELECT` | `Service role full access` | NO | **NOT REQUIRED** |
| **G4** (`session_edits` INSERT) | `src/app/api/admin/sessions/update/route.ts` | `authenticated` (admin/instructor) | `INSERT` | `Service role or staff can insert session_edits` | YES | **REQUIRED — WITH CONDITIONS** |
| **G5** (`inscripciones` SELECT) | `src/app/api/student/dashboard-stats/route.ts` | `authenticated` | `SELECT` | `Inscripciones propias` (`auth.uid() = perfil_id`) | YES | **REQUIRED — WITH CONDITIONS** |
