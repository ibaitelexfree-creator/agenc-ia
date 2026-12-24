# PERFORMANCE IMAGE OPTIMIZATION REPORT

**Date:** 2026-12-23
**Branch:** `develop`

## 1. `/es/rental` Image Bottleneck Findings
On `/es/rental`, `sumTransferSize` is **7,496,865 bytes (7.50 MB)** (`sumEncodedBodySize`: `8,511,663` bytes).
Six unoptimized `.jpg` images account for **6,795,337 bytes (6.80 MB)** (~80% of total page transfer):
1. `/images/alquiler-j80-sin-patron.jpg` — **2,661,158 bytes (2.66 MB)**
2. `/images/experiences/windsurf-board-mooring-v2.jpg` — **936,093 bytes (0.94 MB)**
3. `/images/alquiler-omega-without-skipper-v2.jpg` — **829,372 bytes (0.83 MB)**
4. `/images/alquiler-omega-with-skipper.jpg` — **823,441 bytes (0.82 MB)**
5. `/images/canoe-rental.jpg` — **791,333 bytes (0.79 MB)**
6. `/images/alquiler-j80-patron.jpg` — **753,940 bytes (0.75 MB)**

## 2. Status & Constraint
- `src/lib/rentalPricing.ts` does not hardcode `.jpg` extensions; the `.jpg` URLs are served from database/catalog records.
- Converting/updating database image URLs is out of scope for local-only frontend optimization without database access.
- **Recommendation:** Convert these 6 `.jpg` assets to `.webp` (max 1200px width) and update the corresponding catalog records in DEVELOP/Production.
