# AGENT VALIDATION REPORT
## Getxo Bela Eskola (`apps/getxobelaeskola-web`)

- **Video Inventory & `sea-video-s2.mp4` / `sea-video-s3.mp4`:** **CONFIRMED.** Static code inspection of `Section2Curved.tsx` and `Section3Curved.tsx` independently confirms `shouldLoadVideo` starts `false` and `preload="none"` is set, so they do not download on initial above-the-fold load.
- **Parallax Images (`public/images/home/parallax/`):** **CONFIRMED.** `velero_desktop_v2.avif`, `velero_mobile_v2.avif`, `cielo extendido v2.webp`, and `tierra.webp` are the active assets in `Section1Hero.tsx` and `layout.tsx`. Legacy `cielo.png` (6.02 MB), `tierra.png` (5.78 MB), and `velero.png` (4.24 MB) are unreferenced in `src/`.
- **Browser Network Gap:** **NOT VERIFIED.** Live browser waterfall could not be executed due to subagent quota limits; all network claims are strictly scoped to static code behavior.
