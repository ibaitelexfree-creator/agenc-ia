# PHASE 10E-2 — VIDEO LAZY LOADING ANALYSIS

**Date:** 2026-12-20  

---

## Why `preload="none"` Alone Was Insufficient
- In Chromium, `<video src="..." autoPlay preload="none">` ignores `preload="none"` because `autoPlay` signals immediate playback intent, causing the browser to fetch `sea-video-s2.mp4` (3.73 MB) and `sea-video-s3.mp4` (3.71 MB) during initial page load.

## How `LazySeaVideo` Solves It
- **Initial Render:** `src` and `autoPlay` are omitted; `data-src` holds the MP4 path and `poster` renders the `.webp` frame immediately.
- **Viewport Approach (`rootMargin: '250px'`):** `IntersectionObserver` triggers `video.src = src`, `video.load()`, and `video.play()` just before the section enters the viewport, preventing blank frames while eliminating 100% of below-the-fold MP4 transfer on initial load.
