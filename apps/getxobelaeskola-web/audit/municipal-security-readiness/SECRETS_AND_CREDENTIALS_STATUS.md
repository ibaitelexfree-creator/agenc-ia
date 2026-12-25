# SECRETS AND CREDENTIALS STATUS — GETXO BELA ESKOLA

**Policy:** No secret values, keys, tokens, or `.env` contents are printed in this report.

| Credential | Tracked in Git? | Rotation Required? | Rotation Verified? | Current Status |
|---|---|---|---|---|
| `GOOGLE_PRIVATE_KEY` | No (`.env.local` / VPS) | Yes (previously exposed) | **YES** (`GOOGLE_AUTH=OK` in `getxo-web-develop-live`) | **REMEDIATED** |
| `SUPABASE_SERVICE_ROLE_KEY` | No (`.env.local` / VPS / CI) | **YES (CRITICAL)** | **NO** | **OPEN — BLOCKED ON PHASE 2** |
| `STRIPE_SECRET_KEY` | No (`.env.local` / VPS / CI) | **YES (HIGH)** | **NO** | **OPEN — BLOCKED ON PHASE 2** |
| `STRIPE_WEBHOOK_SECRET` | No (`.env.local` / VPS / CI) | **YES (HIGH)** | **NO** | **OPEN — BLOCKED ON PHASE 2** |
| `CRON_SECRET` | No (`.env.example` template only) | **YES (HIGH)** | **NO** | **OPEN — BLOCKED ON PHASE 2** |

## Git Tracking Check
- `git ls-files "*.env*" "**/.env*"` returned **only** `.env.example`.
- `.env.local` is untracked and contains `STRIPE_SECRET_KEY` with `sk_test_` prefix (TEST mode).
