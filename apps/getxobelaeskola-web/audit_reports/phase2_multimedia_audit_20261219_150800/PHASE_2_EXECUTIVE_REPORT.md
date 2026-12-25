# PHASE 2 EXECUTIVE REPORT — FORENSIC MULTIMEDIA ASSET AUDIT
## Getxo Bela Eskola (`apps/getxobelaeskola-web`)
**Date:** 2026-12-19 | **Branch:** `develop` | **Commit:** `38e6689916d4e4e5c49f27ada5dfe09f28add813` | **Mode:** Strictly Read-Only

---

## 1. Executive Summary
This Phase 2 forensic audit inventoried all image and video assets in `apps/getxobelaeskola-web`, mapped their code references across `src/` and `next.config.mjs`, and evaluated their loading behavior.

- **Images:** 1,015 image files in `public/` totaling **184,078,997 bytes (175.55 MB)** (including pre-generated responsive `_r/` WebP variants).
- **Videos:** 26 video files in `public/` totaling **167,175,274 bytes (159.43 MB)** (21 `.mp4`, 5 `.webm`).
- **Central Question (`sea-video-s2.mp4` & `sea-video-s3.mp4`):** **CONFIRMED** — Both are mounted on the homepage (`/[locale]`) via `HomePrototypeLayout` -> `Section2Curved` / `Section3Curved`, **but they are configured to be DEFERRED** (`shouldLoadVideo` starts `false`, `src={undefined}`, `preload="none"`, `IntersectionObserver` with `rootMargin: '250px'`). They do **not** download on initial above-the-fold load, **but** scrolling near Section 2/3 triggers an **87.26 MB** combined download of non-faststart (`mdat < moov`) 1080p MP4s, and their configured `.webp` poster images (`sea-video-s2-poster.webp`, `sea-video-s3-poster.webp`) are **missing** from `public/videos/`.
- **Limitations:** Live browser/network execution (Agent 4) could not be completed due to subagent API quota exhaustion (`429 RESOURCE_EXHAUSTED`) and server restart; therefore, runtime network transfer measurements are marked **NOT VERIFIED** and all findings are grounded in static code, file metadata, and `next.config.mjs` / `imageLoader.ts` inspection.

---

## 2. Critical Findings
1. **87.26 MB Non-Faststart Below-the-Fold Videos + Missing Posters (`CONFIRMED`, Confidence: 9.8/10)**
   - `public/videos/sea-video-s2.mp4` (46.129 MB) and `public/videos/sea-video-s3.mp4` (41.133 MB) are 1920x1080 `avc1` MP4s with `mdat < moov` (no faststart). Both fail `src/lib/homepage-perf-regressions.test.ts` (`<= 4.2 MB` and `moov < mdat`). Their posters (`sea-video-s2-poster.webp`, `sea-video-s3-poster.webp`) do not exist.
2. **Hero Cloud Video Exceeds Budget & Lacks Faststart (`CONFIRMED`, Confidence: 9.8/10)**
   - `public/images/home/parallax/Fluffy_clouds_drifting_across_sky_202606160528.mp4` (1.322 MB, `mdat < moov`) is mounted above the fold in `Section1Hero.tsx:304-328` with `preload="metadata"` and immediate playback, failing `homepage-perf-regressions.test.ts:60` (`<= 450 KB` + faststart).
3. **5 Hero Blob Videos Download Metadata Immediately (`CONFIRMED`, Confidence: 9.5/10)**
   - `Section1Hero.tsx` mounts 5 `<BlobCard />` instances (`cursos`, `club`, `equipos`, `udalekuak`, `entidades`), each creating a hidden `document.createElement('video')` with `preload="metadata"` and immediate `video.src` assignment on mount (`BlobCard.tsx:42-59`).
4. **Oversized Unoptimized Original Images in `public/images/` (`CONFIRMED`, Confidence: 9.5/10)**
   - `public/images/facilities-hero.jpg` (10.668 MB), `public/images/home/parallax/cielo.png` (6.020 MB), `tierra.png` (5.779 MB), `velero.png` (4.241 MB), and `paralax-2/*.png` (3–5 MB each).
5. **16 Unreferenced Local Video Files (`CONFIRMED`, Confidence: 9.0/10)**
   - 16 of 26 video files (69.517 MB) have zero references in `src/` or `next.config.mjs`.

---

## 3. Overall Confidence & Integrity
- **Overall Confidence:** **9.0 / 10.0** for static code, file metadata, and asset inventory; **0.0 / 10.0 (NOT VERIFIED)** for live browser network waterfall.
- **Integrity:** Zero source files, assets, or git state were modified.
