# PHASE 12A.8 — WEBSITE LINK AND ROUTE AUDIT

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Scope:** Workstream C — Complete Public-Facing Route Inventory, Homepage Versions (`home-1`..`home-13`), and Legacy Domain References

## 1. Mandatory Preservation Rule: Home 1, Home 2, Home 3
- `src/app/[locale]/home-1/page.tsx` — **KEEP (PRESERVE)**
- `src/app/[locale]/home-2/page.tsx` — **KEEP (PRESERVE)**
- `src/app/[locale]/home-3/page.tsx` — **KEEP (PRESERVE)**
- `src/app/[locale]/material/home-1/page.tsx`, `material/home-2/page.tsx`, `material/home-3/page.tsx` — **KEEP (PRESERVE)**

Per operator instruction, `home-1`, `home-2`, and `home-3` are intentionally disconnected from current navigation for future implementation and MUST NOT be deleted, overwritten, renamed, merged, or redirected.

## 2. Experimental Homepage Versions (`home-4` through `home-13`)

| Route | Exists in Repo? | Classification | Recommendation |
|---|---|---|---|
| `/[locale]/home-4` | Yes (`src/app/[locale]/home-4/page.tsx`) | **REVIEW / REMOVE CANDIDATE** | Verify if any internal links or tests reference `home-4`; archive/remove only after operator approval |
| `/[locale]/home-5` .. `home-9` | **No** | N/A | Already absent from `src/app/[locale]/` |
| `/[locale]/home-10` | Yes (`src/app/[locale]/home-10/page.tsx`) | **REVIEW / REMOVE CANDIDATE** | Experimental variant; recommend removal after operator approval |
| `/[locale]/home-11` | Yes (`src/app/[locale]/home-11/page.tsx`) | **REVIEW / REMOVE CANDIDATE** | Experimental variant; recommend removal after operator approval |
| `/[locale]/home-12` | Yes (`src/app/[locale]/home-12/page.tsx`) | **REVIEW / REMOVE CANDIDATE** | Experimental variant; recommend removal after operator approval |
| `/[locale]/home-13` | Yes (`src/app/[locale]/home-13/page.tsx`) | **REVIEW / REMOVE CANDIDATE** | Experimental variant; recommend removal after operator approval |

## 3. Other Orphaned / Test / Duplicate Routes Identified
- **Test/Debug Routes:** `/[locale]/test-chart/page.tsx`, `/[locale]/test-parallax/page.tsx` — **REMOVE CANDIDATE** (debug/test pages exposed in app router).
- **Duplicate/Versioned Service Routes:** `/[locale]/servicios/socias1/page.tsx`, `socias2/page.tsx`, `socias3/page.tsx` alongside `/[locale]/servicios/socias/page.tsx` and `/[locale]/club/socias/page.tsx` — **REVIEW** for consolidation.
- **Placeholder Route:** `/[locale]/en-construccion/page.tsx` — **REVIEW** (ensure no active nav links point here).

## 4. Legacy Domain (`getxobelaeskola.cloud`) References in `src/`
Static search (`Select-String`) identified `getxobelaeskola.cloud` in:
- `src/lib/api.ts` (L21) & `src/lib/api.test.ts` (L89)
- `src/lib/api-headers.ts` (L9) & `src/lib/api-headers.test.ts` (L7)
- `src/lib/google-calendar.ts` (L17)
- `src/lib/platform.ts` (L36)
- `src/lib/seo.ts` (L18) & `src/lib/seo.test.ts` (L31)
- `src/app/sitemap.test.ts` (L86)

**Recommendation:** Migrate remaining `.cloud` references in `src/lib/` to `getxobelaeskola.com` (or environment-driven `NEXT_PUBLIC_SITE_URL`) and update corresponding unit tests.
