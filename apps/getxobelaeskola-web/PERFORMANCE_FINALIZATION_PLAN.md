# PERFORMANCE FINALIZATION PLAN

**Date:** 2026-12-23
**Branch:** `develop`

## Shortest Safe Route to Final Completion (3.75 h)
1. **Deploy `develop` to DEVELOP environment** (operator-authorized).
2. **Run Lighthouse (Mobile & Desktop)** against live DEVELOP URLs (`/es`, `/es/rental`, `/es/academy`) to capture Performance score, LCP, INP, CLS, FCP, and TTFB (1.75 h).
3. **Run API p50/p95 Profiling** on DEVELOP for `/api/weather`, `/api/sea-state`, `/api/aemet`, `/api/admin/bi`, `/api/student/dashboard-stats` (1.00 h).
4. **Apply Targeted Fine-Tuning** only if Lighthouse flags specific JS, font, or `/es/rental` image bottlenecks (1.00 h).
5. **Production Sign-Off** after DEVELOP validation passes.
