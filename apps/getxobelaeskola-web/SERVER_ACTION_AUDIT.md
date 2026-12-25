# SERVER ACTION AUDIT

| File | Function | Auth | Authz / Ownership | Input Validation | Status |
|---|---|---|---|---|---|
| `src/app/actions/stripe.ts` | `verifyPaymentSync(sessionId)` | `supabase.auth.getUser()` | `metadata.user_id` / `client_reference_id` / `customer_email` | `^cs_(test\|live)_[A-Za-z0-9_]+$` | **FIXED** |
| `src/app/[locale]/admin/blog/actions.ts` | `createPost` | `requireAdmin` | `profile.rol === 'admin'` | `titulo_es`, MIME + `<= 5MB` | PASS |
| `src/app/[locale]/admin/blog/actions.ts` | `updatePost` | `requireAdmin` | `profile.rol === 'admin'` | `titulo_es`, MIME + `<= 5MB` | PASS |
| `src/app/[locale]/admin/blog/actions.ts` | `deletePost` | `requireAdmin` | `profile.rol === 'admin'` | Admin-only | PASS |
