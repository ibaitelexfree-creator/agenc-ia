# PHASE 4 PERFORMANCE COMPARISON
| Metric | Before (Static) | After (Static) | Verification |
|---|---|---|---|
| Initial `video.src` assignments on mount | 5 immediate | 0 immediate | Confirmed (`BlobCard.test.tsx`) |
| Initial `preload` attribute | `metadata` (5x) | `none` (5x) | Confirmed (`BlobCard.test.tsx`) |
| Load trigger | Immediate on mount | `IntersectionObserver` (`rootMargin: '200px'`) | Confirmed (`BlobCard.test.tsx`) |
| Live browser network waterfall | Not verified | Not verified | Browser not run |
