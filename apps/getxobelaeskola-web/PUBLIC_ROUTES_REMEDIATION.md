# PUBLIC_ROUTES_REMEDIATION.md — Mission 14.1 (Agent D)

**Target:** `apps/getxobelaeskola-web`  
**Status:** **PASS (Static Route Implementation Complete)**

## Remediated Missing Routes

1. **`src/app/[locale]/legal/page.tsx`**
   - Created localized Legal Notice index page (`es`, `eu`, `en`, `fr` metadata & headings).
   - Links to `/[locale]/privacy`, `/[locale]/cookies`, and `/[locale]/contact`.
   - Does not invent municipal or legal claims.
2. **`src/app/[locale]/servicios/page.tsx`**
   - Created localized Services index page (`es`, `eu`, `en` metadata & headings).
   - Links to existing `/[locale]/servicios/*` sub-routes (`cursos`, `alquileres`, `team-building`, `udalekuak`, `centros-escolares`, `cumpleanos`, `socias`, `tienda`).

## Public Routes Inventory (`src/app/[locale]/`)

All 12 required public routes now have `page.tsx` files:
- `/` (Homepage), `/about`, `/servicios`, `/courses`, `/experiences`, `/rental`, `/contact`, `/auth/login`, `/auth/register`, `/legal`, `/privacy`, `/cookies`.
