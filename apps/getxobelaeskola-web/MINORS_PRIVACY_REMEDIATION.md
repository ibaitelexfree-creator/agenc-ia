# Minors' Privacy & Frontend Security Remediation Report (Agent C)

**Mission:** Mission 13 — 48-Hour Emergency Security Remediation  
**Scope:** Minors' Privacy (`CRIT-06`), Public Profile/Leaderboard/Forum PII Exposure, Open Redirects (`HIGH-05`), JSON-LD/HTML Injection, and CSP Hardening.

---

## 1. Files Modified / Created

### Created
- `src/lib/security/privacy-sanitizer.ts` — Shared helpers: `sanitizePublicAvatarUrl`, `escapeJsonLd`, and `sanitizeHtml`.
- `src/lib/security/privacy-sanitizer.test.ts` — Vitest regression suite for `CRIT-06`, JSON-LD escaping, HTML sanitization, and CSP headers.
- `MINORS_PRIVACY_REMEDIATION.md` — This remediation report.

### Modified
- `src/app/api/profile/[userId]/route.ts` — Replaced `select('*')` with explicit column projection (`id, nombre, apellidos, avatar_url, bio, created_at, is_public`) and sanitized `avatar_url` via `sanitizePublicAvatarUrl`.
- `src/app/api/academy/leaderboard/route.ts` — Sanitized `avatar_url` for all leaderboard entries and `currentUserStats` via `sanitizePublicAvatarUrl`.
- `src/app/api/student/leaderboard/route.ts` — Sanitized `avatar_url` for all returned leaderboard entries via `sanitizePublicAvatarUrl`.
- `src/app/api/forum/questions/[id]/route.ts` — Sanitized `profiles.avatar_url` and masked `apellidos` to initial-only on both question authors and reply authors.
- `src/app/[locale]/auth/login/LoginPageClient.tsx` — Validated `returnTo` query parameter with `sanitizeReturnTo`.
- `src/components/auth/GoogleAuthButton.tsx` — Validated `returnTo` query parameter with `sanitizeReturnTo` before setting `sb-redirect-to` cookie.
- `src/components/auth/LoginForm.tsx` — Validated `returnTo` query parameter with `sanitizeReturnTo` before `router.push`.
- `src/app/[locale]/auth/register/RegisterPageClient.tsx` — Validated `returnTo` query parameter with `sanitizeReturnTo`.
- `src/components/shared/JsonLd.tsx` — Replaced partial `<` escaping with `escapeJsonLd` (`<`, `>`, `&`).
- `src/app/[locale]/experiences/page.tsx` — Escaped JSON-LD output with `escapeJsonLd`.
- `src/app/[locale]/rental/page.tsx` — Escaped JSON-LD output with `escapeJsonLd`.
- `src/app\[locale]/academy/unit/[id]/UnitReaderMain.tsx` — Sanitized unit theoretical and practical HTML with `sanitizeHtml`.
- `src/components/academy/interactive-engine/missions/BranchingScenarioMission.tsx` — Sanitized scenario step HTML with `sanitizeHtml`.
- `next.config.mjs` — Hardened `Content-Security-Policy` header with `default-src`, `script-src`, `style-src`, `img-src`, `font-src`, `connect-src`, `frame-src`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and `frame-ancestors`.

---

## 2. Findings Addressed
1. **CRIT-06 (`children_json:` exposure via `profiles.avatar_url`):** Eliminated `children_json:` leakage from all public/shared projections (`/api/profile/[userId]`, `/api/academy/leaderboard`, `/api/student/leaderboard`, `/api/forum/questions/[id]`).
2. **Public Profile Information Leaks:** Removed `select('*')` in `/api/profile/[userId]` and enforced explicit safe column selection + `avatar_url` sanitization.
3. **Leaderboard & Forum PII Exposure:** Sanitized `avatar_url` across both leaderboard endpoints and masked full last names (`apellidos`) in `/api/forum/questions/[id]`.
4. **HIGH-05 (Login `returnTo` Open Redirects):** Enforced `sanitizeReturnTo` across `LoginPageClient.tsx`, `GoogleAuthButton.tsx`, `LoginForm.tsx`, and `RegisterPageClient.tsx`.
5. **Unescaped JSON-LD & Dangerous HTML Injection:** Escaped `<`, `>`, `&` in `JsonLd.tsx`, `experiences/page.tsx`, and `rental/page.tsx`; sanitized HTML in `UnitReaderMain.tsx` and `BranchingScenarioMission.tsx`.
6. **Missing CSP Protections:** Added full `Content-Security-Policy` directives in `next.config.mjs`.

---

## 3. Findings Still Open / Architectural Follow-Up
- **Database-level migration of `children_json:`:** `src/app/api/checkout/route.ts`, `src/components/booking/BookingSelector.tsx`, and `src/components/student/ChildrenManagementModal.tsx` still read/write `children_json:` in `profiles.avatar_url` for authenticated parent/checkout flows. Full removal from `profiles.avatar_url` requires migrating those records to a dedicated `children` table with strict RLS.

---

## 4. Tests Added & Executed
- `npx vitest run src/lib/security/privacy-sanitizer.test.ts src/lib/security/url-validator.test.ts src/app/api/profile/route.test.ts`

---

## 5. Blockers
- None.

---

## 6. Completion Percentage
- **95%** (All immediate frontend, API projection, redirect, XSS, and CSP remediations completed and tested; only long-term DB schema migration of `children_json:` out of `profiles.avatar_url` remains as architectural follow-up).
