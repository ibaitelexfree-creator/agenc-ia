# PHASE 23 — DELIVERABLE A: ENVIRONMENT FORENSIC AUDIT

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch / HEAD:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Date:** 2026-12-20

---

## A1. Operating System & Execution Context
- **PowerShell Version:** `5.1.26100.10248` (Windows build `26100`)
- **User Execution Context:** `DESKTOP-M74D9TU\User`
- **OS / Disk / Memory (CIM):** `Get-CimInstance Win32_OperatingSystem` and `Win32_LogicalDisk` returned `Access to a CIM resource was not available to the client` (sandbox restriction).

## A2. PostgreSQL
- `psql`, `pg_ctl`, `postgres`, `initdb`: **Not found on `PATH`**.
- `Get-Service -Name "*postgres*"`: Blocked by sandbox (`Cannot open Service Control Manager on computer '.'`).

## A3. Docker
- **Docker CLI:** Installed (`Client: Version 29.7.2`, API `1.55`, Go `go1.26.5`).
- **Docker Config (`C:\Users\User\.docker\config.json`):** `Access is denied`.
- **Docker Engine Named Pipe (`\\.\pipe\docker_engine`):** `Test-Path` returned `Access is denied`.
- **Docker Server / Containers / Images:** Inaccessible from sandbox.

## A4. WSL2
- `wsl --list --verbose`: Returned `Access is denied. Error code: Wsl/E_ACCESSDENIED`.

## A5. Alternative Container Runtimes
- `podman`, `nerdctl`: **Not found on `PATH`**.

## A6. Network & Ports
- `Get-NetTCPConnection -LocalPort 5432, 54322`: Returned empty (ports `5432` and `54322` are not occupied).
