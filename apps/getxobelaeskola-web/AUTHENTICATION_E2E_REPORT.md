# AUTHENTICATION E2E REPORT

## Scope & Disclaimer
These tests use **synthetic fixtures and mocked Supabase Auth HTTP responses** (`e2e/auth.spec.ts`). They verify UI behavior only and **do NOT verify real backend authorization, RLS, or PostgreSQL security**.

## Execution Results (`e2e/auth.spec.ts`)
- **Passed (2/5):**
  - Client-side validation errors for empty/invalid fields (`Email no válido`, `Mínimo 6 caracteres`).
  - Session-expired / `returnTo` query parameter rendering on `/es/auth/login`.
- **Failed (3/5):**
  - `renders login form with email, password, and submit button`
  - `shows loading state and error message on invalid credentials (mocked 400)`
  - `redirects unauthenticated user from protected route to login` (received `http://localhost:3005/es/academy/` instead of `/es/auth/login`).
