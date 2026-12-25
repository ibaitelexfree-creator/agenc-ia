# PUBLIC_PAGES_AUDIT.md — Mission 14 (Agent A)

**Target:** `apps/getxobelaeskola-web`

## Route Existence Audit (`src/app/[locale]/`)

| Public Page | Route Path | File Exists | Status |
|---|---|---|---|
| Homepage | `/[locale]` | `src/app/[locale]/page.tsx` | Present |
| About Us | `/[locale]/about` | `src/app/[locale]/about/page.tsx` | Present |
| Services (Index) | `/[locale]/servicios` | `src/app/[locale]/servicios/page.tsx` | **MISSING** (only sub-routes exist) |
| Sailing Courses | `/[locale]/courses` | `src/app/[locale]/courses/page.tsx` | Present |
| Experiences | `/[locale]/experiences` | `src/app/[locale]/experiences/page.tsx` | Present |
| Boat Rentals | `/[locale]/rental` | `src/app/[locale]/rental/page.tsx` | Present |
| Contact | `/[locale]/contact` | `src/app/[locale]/contact/page.tsx` | Present |
| Login | `/[locale]/auth/login` | `src/app/[locale]/auth/login/page.tsx` | Present |
| Registration | `/[locale]/auth/register` | `src/app/[locale]/auth/register/page.tsx` | Present |
| Legal Notices | `/[locale]/legal` | `src/app/[locale]/legal/page.tsx` | **MISSING** |
| Privacy Policy | `/[locale]/privacy` | `src/app/[locale]/privacy/page.tsx` | Present |
| Cookies Policy | `/[locale]/cookies` | `src/app/[locale]/cookies/page.tsx` | Present |

## Additional Findings

- `homepage-perf-regressions.test.ts` failed 2 checks: missing `_r` WebP images in `public/` and unoptimized MP4s (> 4.2 MB or missing `moov` before `mdat`).
- `Navbar.test.tsx` failed 2 checks: logo/main navigation links rendering and unauthenticated login link rendering.
- Live browser rendering, responsive layout, and locale switching could not be verified in a browser due to `next build` failure and Playwright unavailability.
