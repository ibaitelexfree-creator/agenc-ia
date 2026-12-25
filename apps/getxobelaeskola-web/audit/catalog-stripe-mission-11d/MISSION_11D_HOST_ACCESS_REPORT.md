# MISSION 11D — HOST ACCESS REPORT
Date: 2026-12-23
Branch: `develop` (HEAD `814bdd41`)
Working Directory: `c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web`

## 1. Environment
- **OS**: Microsoft Windows NT 10.0.26300.0
- **PowerShell**: 5.1.26100.10248
- **Node.js**: v24.19.0
- **npm**: 11.17.0
- **Supabase CLI**: v3.7.0 (telemetry disabled via `$env:SUPABASE_TELEMETRY="false"`)

## 2. Sandbox vs. Host Execution
- **Antigravity Sandbox**: Blocked on TLS/network (`The underlying connection was closed: Could not establish trust relationship for the SSL/TLS secure channel`) and `EPERM` on `C:\Users\User\.supabase\telemetry.json.tmp...`.
- **Local Windows Host (`BypassSandbox: true`)**: Verified working.
  - `https://wdxdxwwnvaekpttvchpy.supabase.co`: Reachable (HTTP 404 on HEAD `/`, TLS handshake succeeded).
  - `https://api.stripe.com`: Reachable (HTTP 404 on HEAD `/`, TLS handshake succeeded).

## 3. Authentication Verification (No Secrets Exposed)
- **Supabase DEVELOP**: Verified via `supabase projects list` -> `wdxdxwwnvaekpttvchpy` (`getxobelaeskola-develop`, `eu-central-1`, `ACTIVE_HEALTHY`, `linked: true`). Note: `.env.local` `NEXT_PUBLIC_SUPABASE_URL` points to a different project, so extraction used the linked `wdxdxwwnvaekpttvchpy` project directly via Supabase CLI key resolution in memory.
- **Stripe Sandbox**: Verified `STRIPE_SECRET_KEY` in `.env.local` has `sk_test_` prefix (TEST mode).
