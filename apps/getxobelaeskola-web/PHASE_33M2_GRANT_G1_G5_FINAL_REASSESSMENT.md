# PHASE 33M-2 — GRANT G1–G5 FINAL REASSESSMENT

**Date:** 2026-12-22

| ID | Proposed GRANT | Existing Privilege | Application Requirement | Security Risk | Recommendation | Authorization |
|---|---|---|---|---|---|---|
| G1 | `profiles SELECT` | None | `leaderboard/route.ts` | Low (RLS `auth.uid() = id`; column-level `SELECT` preferred) | **APPROVE WITH RESTRICTIONS** | 0/5 |
| G2 | `legal_consents INSERT` | None | Consent capture | Low (RLS `auth.uid() = user_id`) | **APPROVE FOR OPERATOR AUTHORIZATION** | 0/5 |
| G3 | `stripe_audit_logs SELECT` | None | Admin audit | Low (RLS `rol = 'admin'` + trigger) | **APPROVE FOR OPERATOR AUTHORIZATION** | 0/5 |
| G4 | `session_edits INSERT` | None | Staff edits | Low (RLS `rol IN ('admin','instructor')`) | **APPROVE FOR OPERATOR AUTHORIZATION** | 0/5 |
| G5 | `inscripciones SELECT` | None | Student enrollments | Low (RLS `auth.uid() = perfil_id`) | **APPROVE FOR OPERATOR AUTHORIZATION** | 0/5 |
