# PERFORMANCE OPPORTUNITIES (RANKED)
## Getxo Bela Eskola (`apps/getxobelaeskola-web`)

| Rank | Opportunity | Impact | Complexity | Risk | Confidence | Evidence |
|---:|---|---:|---:|---:|---:|---|
| 1 | Compress `sea-video-s2.mp4` & `sea-video-s3.mp4` to `<= 4.2 MB` with faststart (`moov < mdat`) + generate missing `.webp` posters | 9.5 | 3.0 | 2.0 | 9.8 | Currently 46.13 MB + 41.13 MB (`mdat < moov`), failing `homepage-perf-regressions.test.ts` |
| 2 | Compress `Fluffy_clouds_drifting_across_sky_202606160528.mp4` to `<= 450 KB` with faststart | 8.5 | 2.5 | 2.0 | 9.8 | Currently 1.322 MB (`mdat < moov`), loaded above-the-fold in `Section1Hero.tsx:304-328` |
| 3 | Defer `BlobCard` hidden `<video>` `src` assignment until `IntersectionObserver` intersection (currently `preload="metadata"` on mount for 5 videos) | 7.0 | 3.5 | 2.5 | 9.5 | `BlobCard.tsx:42-59` creates 5 off-DOM `<video>` elements immediately on Hero mount |
| 4 | Archive/remove 16 unreferenced video files (69.52 MB) and legacy `parallax/*.png` originals (21.5+ MB) after final verification | 5.0 | 2.0 | 3.0 | 9.0 | 16 videos have 0 references in `src/`; `cielo.png`, `tierra.png`, `velero.png` superseded by `.webp`/`.avif` |
| 5 | Self-host & compress external Mixkit/Pexels `<video>` assets on auth/kiosko routes | 4.5 | 3.0 | 2.0 | 8.5 | `ForgotPasswordClient.tsx`, `ResetPasswordClient.tsx`, `KioskVideo.tsx` load external MP4s |
