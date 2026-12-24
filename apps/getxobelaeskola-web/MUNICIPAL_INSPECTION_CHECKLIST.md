# MUNICIPAL_INSPECTION_CHECKLIST.md — Mission 14

| Area | Required Score | Evidence-Based Score | Status |
|---|---:|---:|---|
| Homepage and visual presentation | 9.0 | 4.0 | FAIL (missing `_r` WebPs, unoptimized MP4s, `Navbar.test.tsx` failures, no live render) |
| Navigation and links | 9.0 | 4.0 | FAIL (`Navbar.test.tsx` failures, missing `legal/page.tsx` and `servicios/page.tsx`) |
| Public information | 9.0 | 5.0 | FAIL (missing `/[locale]/legal` and `/[locale]/servicios` index pages) |
| Forms and registration | 9.0 | 4.0 | FAIL (`validators.test.ts` 5 failures, `api.test.ts` 7 failures, no live E2E) |
| Mobile usability | 9.0 | 0.0 | BLOCKED (no live browser/responsive verification possible) |
| Accessibility | 8.0 | 0.0 | BLOCKED (no live/automated accessibility run possible) |
| Privacy protection | 10.0 | 5.0 | INCOMPLETE (static/unit checks only; live unauthenticated audit blocked) |
| Administrative security | 10.0 | 5.0 | FAIL (`admin/explorer/route.test.ts` suite failure, `env-validation.test.ts` failure) |
| Critical user journeys | 9.0 | 3.0 | FAIL (`api.test.ts`, `validators.test.ts`, `build` failure, no live E2E) |
