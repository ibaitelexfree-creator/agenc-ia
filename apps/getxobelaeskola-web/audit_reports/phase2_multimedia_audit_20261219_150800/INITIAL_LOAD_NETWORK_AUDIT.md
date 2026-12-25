# INITIAL LOAD NETWORK AUDIT
## Getxo Bela Eskola (`apps/getxobelaeskola-web`)

## Status: NOT VERIFIED IN LIVE BROWSER
Live browser network waterfall testing (Scenarios A–E) could not be completed during this session because the browser subagent encountered API quota exhaustion (`429 RESOURCE_EXHAUSTED`) and the local dev server was stopped by a system restart.

## What Was Verified via Static & Config Inspection
- **Preloads (`src/app/[locale]/layout.tsx:49-52`):**
  - `cielo%20extendido%20v2.webp?v=3` (`fetchPriority="high"`)
  - `tierra.webp?v=5` (`fetchPriority="high"`)
  - `velero_mobile_v2.avif?v=7` (`media="(max-width: 768px)"`, `fetchPriority="high"`)
  - `velero_desktop_v2.avif?v=7` (`media="(min-width: 769px)"`, `fetchPriority="high"`)
  - **Result:** Media queries on `<link rel="preload">` prevent desktop and mobile `velero` from both being preloaded simultaneously.
- **Image Loader (`next.config.mjs:88-91`, `src/lib/imageLoader.ts`):**
  - Uses custom static loader mapping `/images/*` to pre-generated `_r/` WebP variants via `imageManifest.json`.
- **Sea Videos (`Section2Curved.tsx`, `Section3Curved.tsx`):**
  - `shouldLoadVideo` is `false` on initial mount, `src={undefined}`, `preload="none"`. Network transfer is deferred until `IntersectionObserver` (`rootMargin: '250px'`) fires on scroll.
