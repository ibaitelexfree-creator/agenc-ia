# ROUTE MULTIMEDIA ANALYSIS
## Getxo Bela Eskola (`apps/getxobelaeskola-web`)

| Route | Above-the-Fold Media | Below-the-Fold Media | Largest Individual Resources | Potential Initial-Transfer Savings |
|---|---|---|---|---|
| `/[locale]` (Homepage) | `cielo extendido v2.webp` (34 KB, preloaded), `tierra.webp` (186 KB, preloaded), `velero_desktop_v2.avif` (252 KB) / `velero_mobile_v2.avif` (80 KB), `Fluffy_clouds_drifting_across_sky_202606160528.mp4` (1.322 MB), 5x `*_optimized.webm` blob videos (~1.4 MB metadata) | `sea-video-s2.mp4` (46.129 MB, deferred), `sea-video-s3.mp4` (41.133 MB, deferred), section images via `imageLoader.ts` | `sea-video-s2.mp4` (46.13 MB), `sea-video-s3.mp4` (41.13 MB), `Fluffy_clouds...mp4` (1.32 MB) | ~0.9 MB above-the-fold (compress cloud video to <=450 KB); ~80+ MB on scroll (compress sea videos to <=4.2 MB + add posters) |
| `/[locale]/home-1`..`home-4`, `home-10`..`home-13` | Same `HomePrototypeLayout` variants | `sea-video-s2.mp4`, `sea-video-s3.mp4` | Same as Homepage | Same as Homepage |
| `/[locale]/club` & `/[locale]/club/que-es-la-vela` | `VelaHero` / club images via `next/image` (`imageLoader.ts`) | Club section cards | `Quiero_que_empiece_acabe_optimized.mp4` (2.16 MB) is **orphaned** (`Vela3DStage` unmounted) | Low (already using `imageLoader.ts`) |
| `/[locale]/courses`, `/[locale]/rental`, `/[locale]/experiences` | Route hero + course/rental cards via `imageLoader.ts` | Gallery/card images | `alquiler-j80-sin-patron.jpg` (2.54 MB original, served via `_r/` WebP if in manifest) | Medium (ensure all hero/card images are in `imageManifest.json`) |
| `/[locale]/auth/forgot-password`, `/[locale]/auth/reset-password` | External Mixkit MP4 (`autoPlay loop muted playsInline`, `hidden lg:block`) | None | External Mixkit MP4 | Defer or replace with local optimized WebM/poster |
| `/[locale]/academy/kiosko` | External Pexels / Mixkit MP4 (`autoPlay`) | None | External 1080p MP4 | Self-host optimized compressed variant |
