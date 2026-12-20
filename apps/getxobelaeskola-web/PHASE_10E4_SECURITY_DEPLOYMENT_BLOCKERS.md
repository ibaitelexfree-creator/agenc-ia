# PHASE 10E-4 — SECURITY & DEPLOYMENT BLOCKERS

Unresolved operator/infrastructure dependencies (unchanged):
- `.env` / `.env.develop` on VPS (`/opt/getxo-production/getxo-develop`).
- Supabase DEVELOP credentials, Stripe TEST-mode keys, and email sending restrictions.
- Remote Linux CI authentication/TLS and Phase 11D authoritative DDL.
- Production certification: `0%` (prohibited/not authorized).
