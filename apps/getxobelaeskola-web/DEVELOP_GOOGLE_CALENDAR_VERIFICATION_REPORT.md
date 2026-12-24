# DEVELOP & Google Calendar Verification Report

## 1. Fecha y Hora
- **Fecha/Hora**: 2026-12-23T21:03:41+07:00 (Asia/Bangkok, UTC+07:00)

## 2. Alcance y Restricciones
Auditoría técnica de solo lectura y no destructiva sobre DEVELOP (`https://develop.controlmanager.cloud`) y el código fuente local (`apps/getxobelaeskola-web/src/lib/google-calendar.ts`). Sin cambios de infraestructura, sin builds, sin reinicios, sin escrituras en Google Calendar y sin exposición de secretos.

## 3. Resumen Ejecutivo
**PARTIAL**

- La disponibilidad externa de `https://develop.controlmanager.cloud`, su redirección `307 -> /es/` y la respuesta final `200 OK` (`text/html; charset=utf-8`) con `X-Robots-Tag: noindex, nofollow` han sido verificadas.
- El módulo `google-calendar.ts` ha sido auditado.
- **No se declara completada la rotación de Google Calendar**: las comprobaciones internas del VPS (`getxo-web-develop-live`, logs de Next.js, servicios compartidos y lectura real de Google Calendar con la nueva clave) quedan **NOT TESTED / BLOCKED** por ausencia de acceso SSH autenticado al VPS (`76.13.52.6`).

## 4. Tabla de Pruebas y Resultados
| Área | Resultado | Evidencia No Sensible | Observaciones |
|---|---|---|---|
| Identidad Git local | **PASS** | Rama `develop`, HEAD `814bdd41232830c5a4e7b12b59f15593224b3679` | Sin cambios |
| HTTP/HTTPS inicial | **PASS** (con nota TLS) | `HTTP 307` en `1.067s`, `Location: /es/` | `curl.exe` sin `-k` reportó `SEC_E_UNTRUSTED_ROOT` en Windows |
| Cadena de redirección | **PASS** | 1 redirección → `https://develop.controlmanager.cloud/es/` | No apunta a producción |
| Página final (`/es/`) | **PASS** | `HTTP 200`, `text/html; charset=utf-8`, `X-Robots-Tag: noindex, nofollow` | Cabeceras de seguridad presentes |
| Contenedor `getxo-web-develop-live` | **NOT TESTED (BLOCKED)** | Sin acceso SSH a `76.13.52.6` (`Permission denied`) | Pendiente en VPS |
| Logs Next.js | **NOT TESTED (BLOCKED)** | Sin acceso SSH a `76.13.52.6` | Pendiente en VPS |
| Google Calendar (código) | **PASS** | `src/lib/google-calendar.ts` usa `google.auth.JWT` y `replace(/\\n/g, '\n')` | Scope `https://www.googleapis.com/auth/calendar` |
| Google Calendar (lectura real) | **NOT TESTED (BLOCKED)** | Sin acceso SSH al contenedor para ejecutar `listGoogleEvents` | Rotación NO confirmada aún |
| Servicios compartidos | **NOT TESTED (BLOCKED)** | Sin acceso SSH a `76.13.52.6` | Pendiente en VPS |

## 5. Cadena HTTP/HTTPS Completa
1. `GET https://develop.controlmanager.cloud` (sin seguir redirecciones, `-k`):
   - **Código**: `307 Temporary Redirect` (`1.067s`)
   - **Location**: `/es/`
   - **Cabeceras relevantes**: `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Set-Cookie: NEXT_LOCALE=es; Path=/; SameSite=lax`.
2. `GET https://develop.controlmanager.cloud/es/` (tras 1 redirección):
   - **Código final**: `200 OK` (`2.508s`)
   - **Content-Type**: `text/html; charset=utf-8`
3. **Nota TLS**: `curl.exe` con verificación estricta de `schannel` devolvió `SEC_E_UNTRUSTED_ROOT (0x80090325)` en este host Windows.

## 6. Estado del Contenedor, Red, Alias y Logs
**NOT TESTED / BLOCKED**: No se dispone de acceso SSH autenticado a `76.13.52.6` desde este entorno (`Permission denied (publickey,password)`), por lo que no se pudo inspeccionar `getxo-web-develop-live`, `n8n_default` ni los logs de Next.js.

## 7. Autenticación Google y Lectura Real de Calendar
- **Código (`apps/getxobelaeskola-web/src/lib/google-calendar.ts`)**:
  - Transformación de clave: `process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')`.
  - Autenticación: `new google.auth.JWT({ email: SERVICE_ACCOUNT_EMAIL, key: PRIVATE_KEY, scopes: ['https://www.googleapis.com/auth/calendar'] })`.
  - Operación de lectura existente: `listGoogleEvents(timeMin?, timeMax?)` vía `calendar.events.list`.
- **Niveles de verificación**:
  - Variable presente / nueva clave inyectada / autenticación aceptada / permisos sobre calendario / lectura real completada: **NOT TESTED** (requiere ejecución dentro del VPS/contenedor).

## 8. Tests Ejecutados
No se ejecutaron tests adicionales de Google Calendar en esta ronda; se mantuvo el estado limpio de `env-validation.test.ts` (25/25 PASS en WF7-R4).

## 9. Producción y Servicios Compartidos
No se realizó ninguna operación sobre producción, N8n, PostgreSQL, Redis ni Traefik. Su estado en runtime queda **NOT TESTED** por falta de acceso SSH.

## 10. Riesgos, Bloqueos y Siguientes Pasos
- **Bloqueo principal**: Sin acceso SSH autenticado a `76.13.52.6` para verificar `getxo-web-develop-live` y ejecutar una lectura real de `listGoogleEvents`.
- **Riesgo TLS**: Verificar la cadena de certificados de `develop.controlmanager.cloud` desde un cliente estándar Linux/OpenSSL.
- **Siguiente paso**: Ejecutar `listGoogleEvents` (solo lectura, ventana limitada) desde el VPS autorizado y verificar los logs de `getxo-web-develop-live`.

## 11. Comandos Ejecutados (Redactados)
- `curl.exe -sS -o NUL -D - -w ... https://develop.controlmanager.cloud` → exit `1` (`SEC_E_UNTRUSTED_ROOT`)
- `curl.exe -k -sS -o NUL -D - -w ... https://develop.controlmanager.cloud` → exit `0` (`HTTP=307`, `Location: /es/`)
- `curl.exe -k -sS -L -o NUL -w ... https://develop.controlmanager.cloud` → exit `0` (`FINAL_HTTP=200`, `NUM_REDIRECTS=1`)
- `curl.exe -k -sS -L -o NUL -w ... https://develop.controlmanager.cloud/es` → exit `0` (`ES_HTTP=200`)
