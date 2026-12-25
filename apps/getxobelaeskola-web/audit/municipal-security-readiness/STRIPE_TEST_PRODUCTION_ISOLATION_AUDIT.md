# STRIPE TEST PRODUCTION ISOLATION AUDIT — GETXO BELA ESKOLA

**Date:** 2026-12-24 | **Status:** **PASS (Audit Complete — Isolation Finding Identified)**

## 1. Extracted Stripe TEST Webhook Endpoints (`MISSION_11D_STRIPE_SANDBOX_CATALOG.json`)
1. `we_1T0bQSCkVFJsTE8LVPitYlsu` — `https://n8n.srv1368175.hstgr.cloud/webhook/stripe-success` (`enabled`, 6 events, `api_version: 2026-01-28.clover`)
2. `we_1T0a8lCkVFJsTE8LC0y0v7wR` — `https://getxobelaeskola.cloud/api/webhook` (`enabled`, 5 events, `api_version: 2026-01-28.clover`)

## 2. Key Findings
- **TEST vs LIVE Separation**: `.env.local` uses `sk_test_` (TEST mode only).
- **Endpoint Finding**: TEST webhook `we_1T0a8lCkVFJsTE8LC0y0v7wR` targets `https://getxobelaeskola.cloud/api/webhook` (production domain), and **no TEST webhook targets `https://develop.controlmanager.cloud/api/webhook`**.
- **Rotation Safety**: Rotating `STRIPE_SECRET_KEY` (TEST) and `STRIPE_WEBHOOK_SECRET` (TEST) will not affect LIVE mode, but DEVELOP needs its own TEST webhook endpoint configured when authorized.
