# MISSION 10 — SECRET ROTATION RUNBOOK (Fase 2 — Pendiente de Autorización)

**Estado:** **BLOCKED — AWAITING EXPLICIT USER AUTHORIZATION**  
**Regla de seguridad:** Nunca pegar valores de secretos en chats, informes ni commits. Actualizar directamente en el panel oficial, gestor de secretos de GitHub y archivo de entorno del VPS (`chmod 600`).

---

## Orden Recomendado de Rotación
1. **CRON (`CRON_SECRET`)** — Menor impacto externo; control total entre VPS/n8n y Next.js.
2. **Stripe Webhook (`STRIPE_WEBHOOK_SECRET`)** — Independiente de `STRIPE_SECRET_KEY`; permite verificar firma antes de tocar pagos.
3. **Stripe API (`STRIPE_SECRET_KEY`)** — Afecta checkout/portal; usar clave de test en DEVELOP.
4. **Supabase (`SUPABASE_SERVICE_ROLE_KEY`)** — Mayor criticidad (bypass RLS); coordinar actualización de VPS + GitHub Secrets antes de invalidar la anterior.

---

## 1. Runbook: `CRON_SECRET`
1. **Precondiciones:** Identificar en `n8n` y crontab del VPS todos los jobs que llaman a `/api/cron/*`, `/api/admin/marketing/process` y `/api/email/send`.
2. **Generación:** Generar nuevo secreto aleatorio criptográfico (ej. 32+ bytes hex/base64) en el servidor/gestor seguro.
3. **Orden de actualización:**
   - Actualizar `CRON_SECRET` en `/root/getxo-develop.env` (VPS) y GitHub Secrets (si aplica).
   - Recrear/recargar `getxo-web-develop-live` para tomar la nueva variable.
   - Actualizar el header `Authorization: Bearer` en los workflows de `n8n` / cron jobs.
4. **Validación:** Llamada sin token o con token antiguo → `HTTP 401`. Llamada autorizada (en modo dry-run/seguro) → `HTTP 200`.
5. **Rollback:** Restaurar valor anterior en `.env` y `n8n` si algún job crítico falla.

---

## 2. Runbook: `STRIPE_WEBHOOK_SECRET`
1. **Precondiciones:** Acceder al **Stripe Dashboard** (modo Test para DEVELOP) → *Developers → Webhooks*.
2. **Acción en panel:** Seleccionar el endpoint de DEVELOP (`https://develop.controlmanager.cloud/api/webhook`) y usar la opción de **Roll signing secret** (si el panel ofrece ventana de expiración temporal, usarla para evitar caída durante el cambio).
3. **Orden de actualización:**
   - Actualizar `STRIPE_WEBHOOK_SECRET` en `/root/getxo-develop.env` (VPS) y GitHub Secrets.
   - Recargar `getxo-web-develop-live`.
4. **Validación:** Enviar un evento de prueba desde Stripe Dashboard o `stripe trigger` en modo test → `HTTP 200` y registro en `stripe_audit_logs`. Firma inválida → `HTTP 400`.
5. **Rollback:** Si falla la verificación, comprobar que el raw body no se alteró y re-sincronizar el signing secret vigente del panel.

---

## 3. Runbook: `STRIPE_SECRET_KEY`
1. **Precondiciones:** Acceder al **Stripe Dashboard** (modo Test para DEVELOP) → *Developers → API keys*.
2. **Acción en panel:** Generar/rotar la **Secret key** de test (no revocar la anterior hasta validar la nueva si Stripe permite mantenerla temporalmente).
3. **Orden de actualización:**
   - Actualizar `STRIPE_SECRET_KEY` en `/root/getxo-develop.env` (VPS) y GitHub Secrets.
   - Recargar `getxo-web-develop-live`.
4. **Validación:** Iniciar una sesión de checkout de prueba en DEVELOP y confirmar que `src/lib/stripe.ts` inicializa sin errores.
5. **Condición para revocar la clave antigua:** Checkout de prueba `200 OK` y sin errores en logs.

---

## 4. Runbook: `SUPABASE_SERVICE_ROLE_KEY`
1. **Precondiciones:** Acceder al **Supabase Dashboard** del proyecto DEVELOP → *Project Settings → API*.
2. **Acción en panel:** Generar/rotar la clave `service_role` (o nuevas API keys según versión del panel; confirmar en el panel si admite solapamiento).
3. **Orden de actualización:**
   - Actualizar `SUPABASE_SERVICE_ROLE_KEY` en `/root/getxo-develop.env` (VPS) y en GitHub Secrets (`deploy-develop.yml`).
   - Recargar `getxo-web-develop-live`.
   - Actualizar cualquier script operativo en VPS que use `service_role`.
4. **Validación:**
   - `createAdminClient()` inicializa sin errores de aislamiento (`env-validation.mjs`).
   - Webhook de Stripe (`stripe_audit_logs`) y rutas de servidor privilegiadas funcionan.
   - Usuarios normales siguen sujetos a RLS; la nueva clave no aparece en bundles de cliente.
5. **Condición para revocar la clave antigua:** Validación completa en DEVELOP sin errores 401/403 en logs.
