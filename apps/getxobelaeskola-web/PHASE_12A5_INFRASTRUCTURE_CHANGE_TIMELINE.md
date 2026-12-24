# PHASE 12A.5 — INFRASTRUCTURE CHANGE TIMELINE

## Git History Findings
Inspected `git log` for `docker-compose.yml`, `src/app/api/notion/sync/route.ts`, and `src/middleware.ts`:
- `0c536fd5` — `feat: update translations, components, and pages for getxobelaeskola web app deployment`
- `dce6f2e4` — `Bypass Supabase getUser check in middleware for static landing page routes to eliminate 1s TTFB server latency`
- `1d358722` — `Update project files and assets`
- `38e66899` — `feat(guarda-material,courses): update material storage page, shorten windsurf subtitles, fix 150 EUR price`

## Activity Correlation
- **February 2026 / June 8, 2026 / September 26, 2026 / December 19, 2026:** No infrastructure/proxy configuration changes for `getxobelaeskola.cloud` were found in the repository's `docker-compose.yml` or `route.ts` history for these dates.
- **1,545 reservation requests in 22 minutes:** Cannot be attributed to a repository-tracked infrastructure change; requires external hosting/CDN/WAF/DB logs (`NOT TESTED`).
