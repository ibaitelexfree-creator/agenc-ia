# LOCAL SUPABASE ENVIRONMENT DIAGNOSTIC

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop`  
**Date:** 2026-12-24  

## 1. Environment Summary

| Component | Observed Value |
|---|---|
| **Docker Context** | `desktop-linux` (`npipe:////./pipe/dockerDesktopLinuxEngine`) — **Local** |
| **Docker Daemon** | `docker-desktop` / Server Version `29.7.2` (Docker Desktop) |
| **Supabase CLI** | `3.7.0` |
| **Project ID (`supabase/config.toml`)** | `getxobelaeskola` |
| **Configured DB Port** | `54332` (`major_version = 17`), `shadow_port = 54320`, `api.port = 54321` |
| **Migrations Directory** | `supabase/migrations/` — **121** `.sql` files (`20240101000000_fix_missing_cursos.sql` through `20260404000002_phase33m29_horas_navegacion_grants.sql`) |
| **Git Branch** | `develop` (with untracked/modified working tree files) |

## 2. Existing Containers & Volumes

`docker ps -a`:
- `getxo-sec-test` (`postgres:15`, `Up 12 hours`, `127.0.0.1:54322->5432/tcp`)
- `agenc-ia-pg-test` (`postgres:15-alpine`, `Exited (255) 12 hours ago`, `127.0.0.1:54329->5432/tcp`)

`docker volume ls`:
- Three anonymous local volumes (`34a0c4e8...`, `36e903f0...`, `d60f4dea...`).
- **No** `supabase_db_getxobelaeskola` container or `supabase_*` named volumes exist.

## 3. Root Cause of `No such container: supabase_db_getxobelaeskola`

The local Supabase stack for `project_id = "getxobelaeskola"` is not running and its containers (`supabase_db_getxobelaeskola`, etc.) do not exist in the `desktop-linux` Docker context. Meanwhile, two unrelated/ad-hoc PostgreSQL test containers (`getxo-sec-test` on port `54322` and `agenc-ia-pg-test` on port `54329`) are present. Because `supabase/config.toml` binds `[db]` to port `54332` and `[api]` to `54321`, there is no port conflict with `getxo-sec-test` or `agenc-ia-pg-test`.

## 4. Safety & Isolation Assessment

- Docker context is confirmed **local** (`desktop-linux`).
- No remote Supabase project is linked or targeted.
- Existing containers (`getxo-sec-test`, `agenc-ia-pg-test`) and volumes can be preserved untouched.
- Safe to proceed with **Phase 2 — Local Environment Recovery** using `supabase start`.
