# APPLICATION SECURITY STATUS — GETXO BELA ESKOLA

## 1. Scope & Inspected Components
- **Checkout & Payments**:
  - `src/app/api/checkout/route.ts`
  - `src/app/api/checkout/bono/route.ts`
  - `src/app/api/checkout/rental/route.ts`
  - `src/app/api/webhook/route.ts` (uses `stripe.webhooks.constructEvent` for signature verification)
- **Supabase Admin / Service Role Usage**:
  - `createAdminClient` / `SUPABASE_SERVICE_ROLE_KEY` used in server-side API routes (`src/app/api/**`) and `src/lib/supabase/env-validation.mjs` (enforces `FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'`).

## 2. Findings
- **Dynamic `price_data` in Checkout**: All 3 checkout routes construct `price_data` dynamically at runtime. Until Supabase DEVELOP (`wdxdxwwnvaekpttvchpy`) is migrated and populated, server-side price/catalog lookups against DEVELOP cannot be verified end-to-end.
- **No Secret Leakage in Client Bundles**: `.env.example` is the only `.env*` file tracked by Git.
