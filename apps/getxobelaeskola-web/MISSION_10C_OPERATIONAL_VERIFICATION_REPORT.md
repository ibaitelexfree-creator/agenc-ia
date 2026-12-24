# MISSION 10C — OPERATIONAL VERIFICATION REPORT

**Fecha:** 2026-12-23T23:17:24+07:00  
**Proyecto:** Getxo Bela Eskola (`ibaitelexfree-creator/agenc-ia`, rama `develop`, `apps/getxobelaeskola-web`)  
**Estado Global:** **PARTIAL** (verificaciones guiadas de operador pendientes en Supabase, GitHub, Stripe y n8n/VPS).  
**Cambios realizados:** Ninguno (modo estrictamente read-only).

---

## 1. Matriz de Resultados

| Área | Comprobación | Estado | Evidencia no sensible | Bloqueo / acción pendiente |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase** | Proyecto DEVELOP creado | **PARTIAL** | Declarado por usuario (`getxobelaeskola-develop`, Europe, Free, RLS auto ON, Grant auto OFF). | Falta verificación visual en Dashboard. |
| **Supabase** | Project Reference identificado | **NOT VERIFIED** | Aún no reportado por el operador. | Operador debe copiar el Project Ref público. |
| **Supabase** | DEVELOP app apunta al nuevo proyecto | **NOT VERIFIED** | Código protege contra `xbledhifomblirxurtyv`. | Verificar qué `SUPABASE_URL` / ref usa `getxo-web-develop-live`. |
| **Supabase** | Separación frente a producción | **NOT VERIFIED** | Guarda en código `FORBIDDEN_PROD_SUPABASE_REF`. | Confirmar que el ref de DEVELOP ≠ ref de producción. |
| **Supabase** | Data API / grants / RLS settings | **PARTIAL** | Declarado por usuario; pendiente confirmar en Dashboard. | No asumir esquema/migraciones aplicadas. |
| **GitHub** | Secrets requeridos presentes | **NOT VERIFIED** | YAML `deploy-develop.yml` referencia 5 secrets. | Comprobar presencia en GitHub Settings → Actions. |
| **GitHub** | Environment de despliegue identificado | **PARTIAL** | `deploy-develop.yml` inspeccionado localmente. | Confirmar ámbito (Repo/Env) en GitHub Settings. |
| **Stripe** | Test / Live identificados | **NOT VERIFIED** | Sin acceso a Stripe Dashboard. | Operador debe verificar modos Test y Live. |
| **Stripe** | Webhooks y eventos verificados | **NOT VERIFIED** | Ruta conocida: `/api/webhook`. | Confirmar endpoints activos en Test/Live sin revelar signing secrets. |
| **n8n / CRON** | Consumidores inventariados | **NOT VERIFIED** | Endpoints conocidos en código (`/api/cron/*`, `marketing/process`, `email/send`). | Inventariar workflows en n8n y crontab/timers en VPS. |
| **DEVELOP** | Contenedor live y backup conservados | **PARTIAL** | Según handover previo: `getxo-web-develop-live` activo, `backup` detenido, `next` en `none`. | Confirmación actual en VPS pendiente. |
| **DEVELOP** | HTTP / TLS / noindex | **PASS** *(según handover previo)* | `307` → `/es/` → `200`, `X-Robots-Tag: noindex, nofollow`. | Sin cambios. |
| **Google** | Rotación y lectura validadas previamente | **PASS** *(previamente validado)* | `GOOGLE_AUTH=OK`, `CALENDAR_READ=OK`, `EVENTS_RETURNED=0`. | Claves antiguas revocadas. |
