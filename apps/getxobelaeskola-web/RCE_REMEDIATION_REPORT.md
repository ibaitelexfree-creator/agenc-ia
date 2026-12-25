# RCE REMEDIATION REPORT — `/api/notion/sync`

## Finding
`src/app/api/notion/sync/route.ts` previously:
1. Authenticated requests using a hardcoded query parameter secret (`secret !== 'getxo_notion_sync_2026_pro'`).
2. Interpolated `mode` and `table` query parameters directly into `child_process.exec(\`node ${scriptPath} ${mode} ${table || ''}\`)`, enabling OS Command Injection with `SUPABASE_SERVICE_ROLE_KEY` and `NOTION_TOKEN` in the subprocess environment.

## Remediation
1. Removed `child_process.exec` and all shell command construction.
2. Replaced hardcoded secret authentication with `requireAdmin()` (server-side Supabase session + `admin` role verification).
3. Added strict allowlists for `mode` (`'pull' | 'push'`) and `table` (`profiles`, `cursos`, `ediciones_curso`, `inscripciones`, `embarcaciones`, `reservas_alquiler`, `mantenimiento_logs`).
4. Delegated synchronization directly to `NotionSyncService.syncTable(table, mode)`.
