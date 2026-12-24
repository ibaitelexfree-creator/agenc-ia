# MANA SERVICE_ROLE DEPENDENCY INVENTORY (D3)

**Proyecto:** Getxo Bela Eskola (`xbledhifomblirxurtyv`)  
**Modo:** STRICTLY READ-ONLY  
**Fecha:** 2026-12-24

---

## 1. Matriz de Dependencias

| Entorno | Consumidor | Variable | Tipo actual | Migración necesaria | Evidencia |
| :--- | :--- | :--- | :--- | :--- | :--- |
| VPS | Aplicación web (`getxobelaeskola-web`) | `SUPABASE_SERVICE_ROLE_KEY` | `UNKNOWN` | `sb_secret` | Sin acceso SSH al VPS desde este entorno local |
| VPS | Frontend (`getxobelaeskola-web`) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `UNKNOWN` | `sb_publishable` | Sin acceso SSH al VPS desde este entorno local |
| GitHub | `deploy-getxobelaeskola.yml` | `SUPABASE_SERVICE_ROLE_KEY` / `ANON` | `NOT PRESENT` en workflow | Verificar secrets si existen | `git grep` en `.github/workflows/deploy-getxobelaeskola.yml` sin coincidencias |
| n8n | Workflows / Credenciales | Supabase credential | `UNKNOWN` | `UNKNOWN` | Sin acceso a la instancia n8n de producción |
| Aplicación | `src/lib/supabase/admin.ts` | `SUPABASE_SERVICE_ROLE_KEY` | Legacy/variable | `sb_secret` (0 cambios en prod) | Pasa clave directa a `createClient<Database>(...)` |
| Aplicación | `src/lib/metering.ts` | `SUPABASE_SERVICE_ROLE_KEY` | Legacy/variable | `sb_secret` | Verificación de presencia de variable |
| Aplicación | `src/app/api/module/[id]/route.ts` | `SUPABASE_SERVICE_ROLE_KEY` | Legacy/variable | `sb_secret` | Log booleano de presencia |
| Aplicación | `src/lib/supabase/client.ts`, `server.ts`, `middleware.ts` | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Legacy/variable | `sb_publishable` | Lectura estándar de `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Local | `debug_getxo_manafish.js` | Clave hardcoded | `legacy JWT` | Eliminar tras rotación | Archivo untracked, ausente de Git |
