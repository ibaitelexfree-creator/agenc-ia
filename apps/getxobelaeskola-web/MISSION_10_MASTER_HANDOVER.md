# MISSION 10 — MASTER HANDOVER (Secret Rotation & Security Recovery)

**Fecha de referencia:** 23-12-2026 | **Generado:** 2026-12-23T21:29:08+07:00  
**Fase actual:** Fase 1 (Read-Only Discovery & Runbook) — **PARTIAL**  
**Próxima fase (Fase 2 — Rotación coordinada):** **BLOCKED — AWAITING EXPLICIT USER AUTHORIZATION**

---

## A. Resumen Ejecutivo
- **Resultado Fase 1:** **PARTIAL**. Se completó el descubrimiento estático local de consumidores, inicializaciones y workflows CI/CD, sin modificar código, Git ni infraestructura. Queda pendiente de verificar en vivo por el operador: jobs de `n8n`/cron en VPS que usan `CRON_SECRET`, endpoints activos en Stripe Dashboard y estado de GitHub Secrets.
- **Confirmación explícita:** **No se ha rotado, revocado ni modificado ninguna credencial durante esta misión.**

---

## B. Estado de Credenciales

| Credencial | Estado previo confirmado | Consumidores principales | Entornos | Riesgo | Siguiente acción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GOOGLE_PRIVATE_KEY` | **Rotada y verificada previamente** (`GOOGLE_AUTH=OK`, `CALENDAR_READ=OK`) | Contenedor `getxo-web-develop-live` | DEVELOP (VPS) | Mitigado | Ninguna en esta fase |
| `SUPABASE_SERVICE_ROLE_KEY` | **NO rotada** | `src/lib/supabase/admin.ts`, `src/app/api/webhook/route.ts`, `src/lib/metering.ts`, `scripts/*.js`, `deploy-develop.yml` | DEVELOP, CI/CD, Local | **Crítico** (bypass RLS) | Rotar en Fase 2 tras autorización |
| `STRIPE_SECRET_KEY` | **NO rotada** | `src/lib/stripe.ts`, rutas checkout/portal/webhook | DEVELOP, CI/CD, Local | **Alto** (operaciones Stripe) | Rotar en Fase 2 tras autorización |
| `STRIPE_WEBHOOK_SECRET` | **NO rotada** | `src/app/api/webhook/route.ts` | DEVELOP, CI/CD, Local | **Alto** (firma webhooks) | Rotar en Fase 2 tras autorización |
| `CRON_SECRET` | **NO rotada** | `src/app/api/cron/*`, `admin/marketing/process`, `email/send` | DEVELOP, n8n/VPS | **Medio-Alto** (jobs internos) | Inventariar n8n/cron y rotar en Fase 2 |

---

## C. Decisiones y Reglas de Continuidad
1. **No rotar claves públicas:** `NEXT_PUBLIC_SUPABASE_ANON_KEY` es pública con RLS; no tratarla como secreto privilegiado.
2. **Orden de rotación en Fase 2:** `CRON_SECRET` → `STRIPE_WEBHOOK_SECRET` → `STRIPE_SECRET_KEY` → `SUPABASE_SERVICE_ROLE_KEY`.
3. **Protección de infraestructura:** Mantener intactos `getxo-web-develop-live`, `getxo-web-develop-backup`, `getxo-web-develop-next`, `n8n`, PostgreSQL, Redis, Traefik y Producción.

---

## D. Riesgos y Bloqueos
- **Hecho confirmado:** Las 4 credenciales (Supabase, Stripe Secret, Stripe Webhook, CRON) siguen sin rotar desde la exposición previa.
- **Dato no disponible:** Lista exacta de workflows en `n8n` que envían `CRON_SECRET` y configuración exacta de endpoints en Stripe Dashboard.
- **Bloqueo:** Fase 2 requiere autorización expresa del usuario antes de tocar cualquier panel, `.env` o contenedor.

---

## E. Siguiente Paso Exacto
Cuando el usuario autorice expresamente la **Fase 2**:
1. Confirmar en `n8n` / crontab del VPS los consumidores de `CRON_SECRET`.
2. Ejecutar el runbook en [MISSION_10_SECRET_ROTATION_RUNBOOK.md](file:///c:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/MISSION_10_SECRET_ROTATION_RUNBOOK.md) en el orden establecido, validando cada servicio en `https://develop.controlmanager.cloud` antes de revocar claves antiguas.

---

## Documentos de Referencia
- [MISSION_10_SECRET_ROTATION_DISCOVERY_AUDIT.md](file:///c:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/MISSION_10_SECRET_ROTATION_DISCOVERY_AUDIT.md)
- [MISSION_10_SECRET_ROTATION_RUNBOOK.md](file:///c:/Users/User/Desktop/agenc-ia/apps/getxobelaeskola-web/MISSION_10_SECRET_ROTATION_RUNBOOK.md)
