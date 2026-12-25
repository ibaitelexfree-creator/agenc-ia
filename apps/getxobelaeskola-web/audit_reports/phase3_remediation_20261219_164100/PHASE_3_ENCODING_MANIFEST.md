# PHASE 3 ENCODING MANIFEST
- **Toolchain:** `C:\Tools\ffmpeg\bin\ffmpeg.exe` (`9.1-essentials_build-www.gyan.dev`), `C:\Tools\ffmpeg\bin\ffprobe.exe`
- **Sea Videos (`sea-video-s2.mp4`, `sea-video-s3.mp4`):**
  - `-c:v libx264 -preset slow -b:v 3000k -maxrate 3300k -bufsize 6000k -pix_fmt yuv420p -an -movflags +faststart`
- **Hero Cloud Video (`Fluffy_clouds_drifting_across_sky_202606160528.mp4`):**
  - `-c:v libx264 -preset slow -b:v 380k -maxrate 420k -bufsize 800k -pix_fmt yuv420p -an -movflags +faststart`
- **WebP Posters (`sea-video-s2-poster.webp`, `sea-video-s3-poster.webp`):**
  - `-ss 00:00:02 -vframes 1 -vf "scale=1280:-1" -c:v libwebp -quality 82`
