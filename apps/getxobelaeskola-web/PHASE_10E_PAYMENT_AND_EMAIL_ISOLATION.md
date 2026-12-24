# PHASE 10E — PAYMENT AND EMAIL ISOLATION

- **Stripe (`CONDITIONAL PASS`):** DEVELOP must use Stripe test credentials (`pk_test_...`, `sk_test_...`, `whsec_...`). Operator must ensure no live Stripe keys are placed in `.env.develop`.
- **Resend / Email (`CONDITIONAL PASS`):** DEVELOP should use a test/dev `RESEND_API_KEY` or leave it disabled to prevent sending real customer emails.
- **Notion / IoT (`CONDITIONAL PASS`):** Use dev/disabled values in `.env.develop`.
