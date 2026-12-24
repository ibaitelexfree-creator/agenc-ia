# MISSION 10B — OPERATIONAL VERIFICATION AUDIT (Fase 1B: Read-Only)

**Fecha de referencia:** 23-12-2026 | **Generado:** 2026-12-23T23:02:54+07:00  
**Repositorio:** `ibaitelexfree-creator/agenc-ia` | **Rama:** `develop` | **HEAD local:** `814bdd41232830c5a4e7b12b59f15593224b3679`  
**Resultado:** **PARTIAL** (verificación local completa; sin acceso remoto autorizado a VPS, n8n, GitHub Settings, Stripe Dashboard ni Supabase Dashboard).

---

## 1. Matriz de Verificación Operativa

| Área | Estado | Evidencia | Bloqueo / Acción requerida |
| :--- | :--- | :--- | :--- |
| **n8n** | **NOT VERIFIED** | Sin acceso a la instancia n8n del VPS. | Operador debe revisar workflows activos/inactivos con nodos HTTP Request hacia `/api/cron/*`, `/api/admin/marketing/process`, `/api/email/send`. |
| **crontab/systemd** | **NOT VERIFIED** | Sin acceso SSH al VPS (`76.13.52.6`). | Operador debe revisar `crontab -l`, `/etc/crontab`, `/etc/cron.d/*` y `systemctl list-timers`. |
| **GitHub Secrets** | **PARTIAL** | `deploy-develop.yml` referencia: `GITHUB_TOKEN`, `TS_OAUTH_CLIENT_ID`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_APP_DIR`. | Existencia real en GitHub Settings → **NOT VERIFIED** (requiere revisión del operador). |
| **Stripe Test** | **NOT VERIFIED** | Sin acceso a Stripe Dashboard (modo Test). | Operador debe confirmar endpoints activos (ej. `https://develop.controlmanager.cloud/api/webhook`) y eventos seleccionados sin revelar signing secrets. |
| **Stripe Live** | **NOT VERIFIED** | Sin acceso a Stripe Dashboard (modo Live). | Operador debe confirmar separación estricta respecto a DEVELOP. |
| **Supabase DEVELOP** | **NOT VERIFIED** | Código en `src/lib/supabase/env-validation.mjs` exige project ref distinto a producción. | Confirmar en `/root/getxo-develop.env` (solo host/ref no secreto) qué proyecto usa `getxo-web-develop-live`. |
| **Supabase Producción** | **NOT VERIFIED** | `FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'` en `env-validation.mjs` (línea 1). | Confirmar en Supabase Dashboard que DEVELOP y Producción son proyectos separados. |
| **Separación Supabase** | **NOT VERIFIED** | Protegida por código en DEVELOP, no verificada en runtime VPS. | Bloqueo crítico si compartieran proyecto; confirmar antes de rotar. |
| **Contenedor live** | **PARTIAL** | Evidencia previa del usuario: `getxo-web-develop-live` en `n8n_default`, labels Traefik `getxo-dev`, `/root/getxo-develop.env`. | Inspección en vivo de imagen/digest/healthcheck pendiente en VPS. |

---

## 2. Estado de Credenciales y Preparación para Fase 2

| Credencial | Estado | Consumidores confirmados (código) | Pendientes | ¿Lista para rotación? |
| :--- | :--- | :--- | :--- | :--- |
| `GOOGLE_PRIVATE_KEY` | Rotada y verificada previamente | `getxo-web-develop-live` | Ninguno | N/A (ya rotada) |
| `SUPABASE_SERVICE_ROLE_KEY` | **NO rotada** | `src/lib/supabase/admin.ts`, `webhook/route.ts`, `metering.ts`, `scripts/*.js` | Confirmar separación de proyectos DEVELOP vs. Producción | **NO** |
| `STRIPE_SECRET_KEY` | **NO rotada** | `src/lib/stripe.ts`, rutas checkout/portal/webhook | Confirmar modo Test en DEVELOP y separación de Live | **NO** |
| `STRIPE_WEBHOOK_SECRET` | **NO rotada** | `src/app/api/webhook/route.ts` | Confirmar endpoint activo en Stripe Test Dashboard | **NO** |
| `CRON_SECRET` | **NO rotada** | `/api/cron/*`, `/api/admin/marketing/process`, `/api/email/send` | Inventariar workflows de `n8n` y `crontab`/timers del VPS | **NO** |
