# PHASE 10E — OPERATOR CONFIGURATION TEMPLATE

Sanitized `.env.develop.example` template for `/opt/getxo-production/.env.develop` (operator-provisioned only):

```dotenv
# === REQUIRED: ISOLATED DEVELOP SUPABASE ===
NEXT_PUBLIC_SUPABASE_URL=https://<develop-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<develop-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<develop-service-role-key>
SUPABASE_URL=https://<develop-project-ref>.supabase.co

# === REQUIRED: DEVELOP APP ORIGIN ===
NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud
NEXT_PUBLIC_SITE_URL=https://develop.controlmanager.cloud

# === REQUIRED FOR PAYMENTS: STRIPE TEST MODE ONLY ===
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_<placeholder>
STRIPE_SECRET_KEY=sk_test_<placeholder>
STRIPE_WEBHOOK_SECRET=whsec_<develop-test-webhook>

# === REQUIRED FOR INTERNAL/CRON ROUTES ===
CRON_SECRET=<unique-develop-cron-secret>
INTERNAL_API_SECRET=<unique-develop-internal-secret>

# === OPTIONAL / DISABLED IN DEVELOP ===
RESEND_API_KEY=
DEFAULT_FROM_EMAIL=noreply@develop.controlmanager.cloud
ADMIN_EMAIL=admin@develop.controlmanager.cloud
NOTION_TOKEN=
NOTION_SYNC_SECRET=
```
