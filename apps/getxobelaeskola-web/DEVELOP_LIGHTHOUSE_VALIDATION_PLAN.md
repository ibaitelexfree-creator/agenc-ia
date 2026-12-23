# DEVELOP LIGHTHOUSE VALIDATION PLAN

**Date:** 2026-12-23
**Target:** Live DEVELOP URL (`https://develop.<domain>`)

## 1. Routes & Modes
- Routes: `/es`, `/es/rental`, `/es/academy`
- Modes: **Mobile** (default throttling) and **Desktop** (`--preset=desktop`)

## 2. Exact Commands (Run on Machine with `lighthouse` CLI)
```bash
lighthouse https://<DEVELOP_URL>/es --output=json --output-path=./lh-es-mobile.json
lighthouse https://<DEVELOP_URL>/es --preset=desktop --output=json --output-path=./lh-es-desktop.json
lighthouse https://<DEVELOP_URL>/es/rental --output=json --output-path=./lh-rental-mobile.json
lighthouse https://<DEVELOP_URL>/es/rental --preset=desktop --output=json --output-path=./lh-rental-desktop.json
lighthouse https://<DEVELOP_URL>/es/academy --output=json --output-path=./lh-academy-mobile.json
lighthouse https://<DEVELOP_URL>/es/academy --preset=desktop --output=json --output-path=./lh-academy-desktop.json
```

## 3. Metrics to Collect
- Performance score (`>= 90`), LCP (`< 2.5 s`), CLS (`< 0.1`), FCP, TBT, Speed Index, TTFB, total transfer size, and largest image/media resources.
- Record exact `lighthouse --version`.
