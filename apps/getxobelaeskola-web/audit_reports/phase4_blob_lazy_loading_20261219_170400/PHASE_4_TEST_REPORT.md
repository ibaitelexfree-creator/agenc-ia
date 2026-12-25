# PHASE 4 TEST REPORT
- **`npx vitest run src/components/blobs/BlobCard.test.tsx`:** **PASS (4/4)**
  - Defers `video.src` on initial mount with `preload="none"`.
  - Loads `video.src` once on intersection and avoids duplicate `video.load()` calls.
  - Plays video on visibility intersection and cleans up observers + `<video>` element on unmount.
  - Handles 5 independent `BlobCard` instances without cross-talk.
- **`npx vitest run src/lib/homepage-perf-regressions.test.ts`:** `3 passed | 1 failed (4)` (1 pre-existing unrelated failure for 15 missing `images/_r/` collaborator WebPs).
