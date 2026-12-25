# PHASE 3A TOOLCHAIN REPORT — FFmpeg TOOLCHAIN RECOVERY
**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop` | **Commit:** `38e6689916d4e4e5c49f27ada5dfe09f28add813`  
**Status:** **PASS**

## 1. Download Source & Checksum Verification
- **Source:** `https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip` (linked from `https://ffmpeg.org/download.html`)
- **Checksum URL:** `https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip.sha256`
- **Expected SHA-256:** `B9BBBB3ACECE000CBEEC994F856649354E52C773807841E78908374B24D658FD`
- **Actual SHA-256:** `B9BBBB3ACECE000CBEEC994F856649354E52C773807841E78908374B24D658FD`
- **Verification:** **MATCH**

## 2. Executable Paths & Versions
- **`ffmpeg.exe`:** `C:\Tools\ffmpeg\bin\ffmpeg.exe` (`110,590,976` bytes)
  - Version: `ffmpeg version 9.1-essentials_build-www.gyan.dev`
- **`ffprobe.exe`:** `C:\Tools\ffmpeg\bin\ffprobe.exe` (`110,374,912` bytes)
  - Version: `ffprobe version 9.1-essentials_build-www.gyan.dev`

## 3. Actual Test Results
- `ffmpeg.exe -version`: **PASS** (exit code 0)
- `ffprobe.exe -version`: **PASS** (exit code 0)
- `ffprobe.exe` probe on `public\videos\sea-video-s2.mp4`: **PASS** (exit code 0)
  - Video stream: `h264`, `1920x1080`, `24/1` fps
  - Audio stream: `aac`
  - Format: `duration: 10.000000s`, `size: 48369937` bytes, `bit_rate: 38695949` bps

## 4. Remaining Blockers
- None for FFmpeg/FFprobe. Repository files, `package.json`, lockfiles, and global Windows environment variables were not modified.
