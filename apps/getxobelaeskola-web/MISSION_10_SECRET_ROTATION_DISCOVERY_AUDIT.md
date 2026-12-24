# MISSION 10 — SECRET ROTATION DISCOVERY AUDIT (Fase 1: Read-Only)

**Fecha de referencia:** 23-12-2026  
**Hora de generación:** 2026-12-23T21:29:08+07:00  
**Repositorio:** `ibaitelexfree-creator/agenc-ia` | **Rama:** `develop` | **HEAD local:** `814bdd41232830c5a4e7b12b59f15593224b3679`  
**Estado de Git:** Dirty (cambios previos sin commit intactos).  
**Resultado de la auditoría:** **PARTIAL** (descubrimiento estático local completo; acceso a VPS, GitHub Secrets, n8n y paneles de proveedores no disponible en modo solo lectura local).

---

## 1. Resumen Ejecutivo y Estado Confirmado

Durante un incidente previo se compartieron valores de entorno en una salida de `docker inspect`.
- **Google (`GOOGLE_PRIVATE_KEY`):** Rotada y verificada previamente por el usuario en `getxo-web-develop-live` (`GOOGLE_AUTH=OK`, `CALENDAR_READ=OK`).
- **Supabase (`SUPABASE_SERVICE_ROLE_KEY`), Stripe (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`), CRON (`CRON_SECRET`):** **NO rotadas** (confirmado por el usuario).
- **Acción realizada en esta misión:** Ninguna rotación, revocación, despliegue ni modificación de archivos/infraestructura.

---

## 2. Inventario de Dependencias por Credencial (Sin Secretos)

### 2.1 Supabase (`SUPABASE_SERVICE_ROLE_KEY` vs. claves públicas)
- **Clave privilegiada (`SUPABASE_SERVICE_ROLE_KEY`):** Salta todas las políticas RLS; uso exclusivo en servidor.
  - Inicialización principal: `src/lib/supabase/admin.ts` (`createAdminClient()`, con guardas de aislamiento DEVELOP en `src/lib/supabase/env-validation.mjs`).
  - Consumidores directos/indirectos:
    - `src/app/api/webhook/route.ts` (webhook de Stripe, usa `createAdminClient()`).
    - `src/lib/metering.ts`
    - `src/app/api/module/[id]/route.ts`
    - Scripts de mantenimiento/datos en `scripts/`: `check_rental_images.js`, `fix_item23.js`, `fix_remaining_images.js`, `fix_rental_images_db.js`, `revert_images.js`, `update_j80_db.js`.
  - CI/CD: `.github/workflows/deploy-develop.yml` (líneas 180, 182, 238, 242).
- **Claves públicas/anon (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`):**
  - `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/middleware.ts`, `src/components/auth/LoginForm.tsx`.
  - **Nota:** `NEXT_PUBLIC_SUPABASE_ANON_KEY` es una clave pública diseñada para el navegador protegida por RLS; **no** debe tratarse ni rotarse como secreto privilegiado salvo compromiso del proyecto completo.

### 2.2 Stripe (`STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET`)
- **`STRIPE_SECRET_KEY`:**
  - Inicialización SDK: `src/lib/stripe.ts` (línea 3 y 15; `apiVersion: '2024-06-20'`).
  - Consumidores: rutas de checkout, suscripciones, portal de cliente y `src/app/api/webhook/route.ts`.
- **`STRIPE_WEBHOOK_SECRET`:**
  - Consumidor: `src/app/api/webhook/route.ts` (línea 9).
  - Validación de firma: lee el raw body con `await request.text()` (línea 24) y valida con `stripe.webhooks.constructEvent(body, signature, webhookSecret)` (línea 30).
  - Persistencia/auditoría: inserta en `stripe_audit_logs` vía `createAdminClient()`.

### 2.3 CRON (`CRON_SECRET`)
- **Endpoints protegidos:**
  - `src/app/api/cron/check-alerts/route.ts` (línea 10; valida `Authorization: Bearer <token>` con `timingSafeEqualSecret`).
  - `src/app/api/cron/process-newsletters/route.ts` (línea 12).
  - `src/app/api/cron/weekly-challenge/route.ts` (línea 9).
  - `src/app/api/admin/marketing/process/route.ts` (línea 16).
  - `src/app/api/email/send/route.ts` (líneas 8, 13; referencia `CRON_SECRET` / `INTERNAL_API_SECRET`).
- **Dependencia externa probable:** Workflows de `n8n` o cron del VPS que invoquen estos endpoints con `Authorization: Bearer`. (Pendiente de confirmar en el panel de n8n / crontab del VPS).

---

## 3. Mapa de Inyección y Almacenamiento

| Entorno | Variables | Método de inyección | Certeza |
| :--- | :--- | :--- | :--- |
| **DEVELOP (VPS)** | `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CRON_SECRET` | Archivo de entorno en VPS (`/root/getxo-develop.env` según contexto histórico) inyectado al contenedor `getxo-web-develop-live`. | Confirmado (contexto VPS) |
| **CI/CD (GitHub Actions)** | Variables de entorno/secrets en `.github/workflows/deploy-develop.yml` | GitHub Secrets → workflow de despliegue. | Confirmado (líneas 180-242) |
| **Local** | Variables en `.env.local` / `.env` (no inspeccionados en contenido) | Next.js / scripts Node. | Probable |
| **Producción** | Equivalentes de producción | Intocable en esta fase; requiere inventario separado antes de rotar producción. | Desconocido (fuera de alcance) |

---

## 4. Brechas y Dependencias No Resueltas
1. **Paneles externos:** No se pudo consultar qué workflows de `n8n` o cron jobs del VPS llaman a `/api/cron/*` con `CRON_SECRET`.
2. **Endpoints de Webhook en Stripe:** Pendiente de confirmar en el Stripe Dashboard cuántos endpoints activos existen para DEVELOP vs. Producción.
3. **HEAD del VPS:** No verificado directamente por falta de acceso remoto autorizado (`NOT TESTED`).
