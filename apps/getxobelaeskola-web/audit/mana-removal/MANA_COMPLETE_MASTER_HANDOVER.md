# MANA COMPLETE MASTER HANDOVER — D4 RUNBOOK & N8N TARGET CHECK

**Proyecto:** Getxo Bela Eskola (`agenc-ia`)  
**Supabase Production:** `xbledhifomblirxurtyv` | **DEVELOP:** `wdxdxwwnvaekpttvchpy`  
**Fecha:** 2026-12-24

---

## 1. Clasificación de Credencial n8n

- **Credencial:** `Supabase account` (`type: supabaseApi`) → **`UNKNOWN`** (UI de n8n no accesible desde este entorno; no se descifra `credentials_entity.data`).
- **Workflows relacionados:**
  - `a9WMDBnjr14a09bn` — `Stripe Webhook Handler - Complete` (**active: true**)
  - `eeqPCy1bi0DhhlxA` — `RAG GITHUB` (**active: false**)
- **Comprobación manual (1 minuto en n8n UI):** Abrir **Credentials → `Supabase account`** y verificar si el **Host / Project URL** apunta a `xbledhifomblirxurtyv.supabase.co` (`CONFIRMED_PRODUCTION`) o a otro proyecto (`CONFIRMED_OTHER_PROJECT`).

---

## 2. Superficie de Cambio D4

1. **Backend Producción:** `SUPABASE_SERVICE_ROLE_KEY` en `/opt/getxo-production/.env.production` (actualmente `legacy_jwt`) + recreación/reinicio de `getxo-web` (`/opt/getxo-production/repo/docker-compose.yml`, servicio `web`).
2. **Frontend Producción:** `NEXT_PUBLIC_SUPABASE_ANON_KEY` ya es `sb_publishable` → **sin cambios**.
3. **n8n (`Supabase account`):** **Solo si se confirma `CONFIRMED_PRODUCTION`** en la UI de n8n.

---

## 3. Runbook D4 (Pendiente de Autorización Explícita)

- **A. Preflight:** Confirmar ref `xbledhifomblirxurtyv`, acceso a Supabase Dashboard + VPS + n8n UI, transferencia segura de clave (sin pegar en chat/logs), health baseline, y que la clave legacy sigue activa.
- **B. Creación de clave:** Crear nueva `sb_secret_...` en `xbledhifomblirxurtyv` manteniendo legacy activa.
- **C. Migración Backend:** Actualizar solo `SUPABASE_SERVICE_ROLE_KEY` en `/opt/getxo-production/.env.production` y reiniciar solo `getxo-web` (`docker compose -f /opt/getxo-production/repo/docker-compose.yml --env-file /opt/getxo-production/.env.production up -d web`).
- **D. n8n (condicional):** Si `CONFIRMED_PRODUCTION`, actualizar `Supabase account` en n8n UI; validar `Stripe Webhook Handler - Complete` sin disparar eventos/pagos reales.
- **E. Validación:** Health/logs de `getxo-web`, homepage, auth/sesión, `/api/module/[id]`, metering/admin (sin 401/403/5xx).
- **F. Rollback:** Mientras legacy siga activa, restaurar el valor anterior en `.env.production` (y n8n si se cambió) y reiniciar `getxo-web`.
- **G. Revocación (paso final separado):** Tras confirmar 100% de funcionamiento con `sb_secret_...`, desactivar legacy `service_role` en Supabase Dashboard y eliminar `debug_getxo_manafish.js`.
