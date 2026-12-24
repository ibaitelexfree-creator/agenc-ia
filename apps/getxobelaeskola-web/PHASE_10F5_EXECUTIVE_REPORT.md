# PHASE 10F-5 — EXECUTIVE REPORT

**Date:** 2026-12-20 | **Container:** `3d7e89f17fee` (`getxo-web-develop`) | **Final Decision:** **PARTIAL PASS**  

- **Stripe Mode:** **TEST CONFIRMED** (`pk_test_` + `sk_test_` + `whsec_` present).
- **App URL:** `https://develop.controlmanager.cloud` (**DEVELOP CONFIRMED**).
- **Outbound Email:** **OUTBOUND EMAIL DISABLED** (`RESEND_API_KEY`, `DEFAULT_FROM_EMAIL`, `ADMIN_EMAIL` absent).
- **Supabase Identity:** **UNKNOWN / OPERATOR CONFIRMATION REQUIRED** (variables present in `Config.Env`; project ref not printed/queried).
- **Reproducibility:** **NOT REPRODUCIBLE** (`/opt/getxo-production/getxo-develop/.env` missing on disk).
