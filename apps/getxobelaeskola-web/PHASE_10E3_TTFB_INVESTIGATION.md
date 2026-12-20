# PHASE 10E-3 — TTFB INVESTIGATION

- Warm median TTFB is **25 ms** (`/es`), **69 ms** (`/es/rental`), and **14 ms** (`/es/academy`) — all well below `< 200 ms`.
- Cold-hit p95 TTFB (`359 ms` on `/es`, `288 ms` on `/es/rental`) is driven by initial Next.js server/middleware cold start.
- Production TTFB depends on VPS/Traefik/Supabase network latency and cannot be extrapolated from localhost.
