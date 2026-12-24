# PHASE 8 ASSET REGRESSION AUDIT
**Finding:** **Confirmed pre-existing repository issue** (absent before Phases 3–7; not a regression).  
Original collaborator assets exist in `public/images/collaborators/`, but the 15 generated `images/_r/*-400.webp` variants (`logo-plan-recuperacion-400.webp` + 14 `collaborators/*-400.webp`) are missing from `public/images/_r/`.

| Asset | Referenced | Exists | Git tracked | Original available | Finding |
|---|---|---|---|---|---|
| `images/_r/logo-plan-recuperacion-400.webp` | Yes (`imageManifest.json`) | No | No | Yes | Pre-existing missing `_r` variant |
| `images/_r/collaborators/*-400.webp` (14 files) | Yes (`imageManifest.json`) | No | No | Yes (`public/images/collaborators/`) | Pre-existing missing `_r` variants |
