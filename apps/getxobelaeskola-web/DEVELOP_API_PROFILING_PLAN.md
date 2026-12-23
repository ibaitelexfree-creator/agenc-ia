# DEVELOP API PROFILING PLAN

**Date:** 2026-12-23
**Target:** Live DEVELOP URL

| Endpoint | Auth Required | Safe Read-Only? | Repetitions | Metrics |
|---|---|---|---:|---|
| `/api/weather` | No (public) | Yes (`GET`) | 10 | p50, p95, status |
| `/api/sea-state` | No (public) | Yes (`GET`) | 10 | p50, p95, status |
| `/api/aemet` | No (public) | Yes (`GET`) | 10 | p50, p95, status |
| `/api/admin/bi` | Yes (Admin session) | Yes (`GET`) | 10 | p50, p95, status |
| `/api/student/dashboard-stats` | Yes (Student session) | Yes (`GET`) | 10 | p50, p95, status |
| `/api/evaluation/start` | Yes (Student session) | **No (mutating `POST`)** | — | **Skip unless authorized** |

- Use `curl -w "%{time_total}\n" -o /dev/null -s` with `10`s timeout; never log credentials.
