# DEVELOP — Auditoría Read-Only de Proxy TLS Windows y Estado de Credenciales

**Fecha y hora de generación:** 2026-12-23T21:24:09+07:00  
**Alcance:** Diagnóstico read-only del proxy HTTPS local en Windows y revisión documental del estado de rotación de credenciales expuestas anteriormente.  
**Restricciones aplicadas:** Sin cambios de infraestructura, código, Git, certificados, variables de entorno ni credenciales.

---

## 1. Diagnóstico Read-Only del Proxy HTTPS en Windows

### 1.1 Evidencia comparativa (pruebas del usuario)
- **Con proxy (`https_proxy=http://127.0.0.1:54245`):**
  - Resultado previo reportado por el usuario: error TLS `SEC_E_UNTRUSTED_ROOT (0x80090325)`.
- **Sin proxy (`curl.exe --noproxy "*" -Iv https://develop.controlmanager.cloud`):**
  - DNS resolvió `develop.controlmanager.cloud` a `76.13.52.6`.
  - Conexión directa al puerto `443` establecida.
  - TLS negociado mediante Schannel sin error de certificado.
  - Respuesta `HTTP 307 Temporary Redirect`, `Location: /es/`, `X-Robots-Tag: noindex, nofollow`.
  - No se produjo `SEC_E_UNTRUSTED_ROOT`.

### 1.2 Inspección local read-only en Windows
Comandos ejecutados en PowerShell en modo solo lectura:
- `Get-NetTCPConnection -LocalPort 54245 -State Listen -ErrorAction SilentlyContinue` → Sin resultados (no hay listener activo en `54245`).
- `Get-ChildItem Env: | Where-Object { $_.Name -match '^(http_proxy|https_proxy|all_proxy|no_proxy)$' }` → Variables presentes en la sesión:
  - `http_proxy = http://127.0.0.1:53054`
  - `https_proxy = http://127.0.0.1:53054`
- `Get-NetTCPConnection -LocalPort 53054 -State Listen -ErrorAction SilentlyContinue` → `No listener on 53054`.

### 1.3 Conclusión limitada y estado
- **Origen del proceso proxy:** **UNRESOLVED** (ninguno de los puertos `54245` ni `53054` tiene un proceso escuchando en el momento de la inspección).
- **Localización del problema:** El fallo `SEC_E_UNTRUSTED_ROOT` ocurre únicamente en la ruta que atraviesa el proxy local y desaparece al omitirlo con `--noproxy "*"`. Esto apunta al proxy local o a su cadena de certificados, pero no identifica qué aplicación lo controla ni demuestra por sí solo inspección TLS activa.
- **Siguiente paso recomendado (basado en evidencia real):** Cuando el proxy local vuelva a estar activo y reproduzca el error, ejecutar inmediatamente `Get-NetTCPConnection -LocalPort <PUERTO_PROXY> -State Listen` y `Get-Process -Id <PID>` para identificar el binario propietario.

---

## 2. Revisión Documental de Credenciales Expuestas

Contexto: Exposición accidental previa de valores de entorno y fragmentos PEM al compartir una salida de `docker inspect`. No se incluyen IDs de claves, rutas sensibles ni valores privados.

| Credencial | Estado documental | Evidencia / Fuente | Riesgo operativo si no se rota |
| :--- | :--- | :--- | :--- |
| `GOOGLE_PRIVATE_KEY` | **ROTATED & VERIFIED (live)** | Usuario revocó las 2 claves antiguas, creó una nueva clave y la incorporó al candidato live. Prueba en `getxo-web-develop-live`: `GOOGLE_AUTH=OK`, `CALENDAR_READ=OK`, `EVENTS_RETURNED=0`. | Mitigado para las claves revocadas. |
| `SUPABASE_SERVICE_ROLE_KEY` | **ROTATION STATUS UNKNOWN / USER CONFIRMATION REQUIRED** | `SECRET_EXPOSURE_STATUS.md` indica `UNKNOWN (requires operator confirmation)`. Sin constancia explícita de rotación. | Bypass total de RLS; acceso administrativo de lectura/escritura/borrado sobre datos del proyecto Supabase asociado. |
| `STRIPE_SECRET_KEY` | **ROTATION STATUS UNKNOWN / USER CONFIRMATION REQUIRED** | `SECRET_EXPOSURE_STATUS.md` indica `UNKNOWN (requires operator confirmation)`. Sin constancia explícita de rotación. | Acceso a operaciones de cobro, reembolsos y datos de clientes/pagos en Stripe. |
| `STRIPE_WEBHOOK_SECRET` | **ROTATION STATUS UNKNOWN / USER CONFIRMATION REQUIRED** | `SECRET_EXPOSURE_STATUS.md` indica `UNKNOWN (requires operator confirmation)`. Sin constancia explícita de rotación. | Posibilidad de firmar o falsificar eventos de webhook como si procedieran de Stripe. |
| `CRON_SECRET` | **ROTATION STATUS UNKNOWN / USER CONFIRMATION REQUIRED** | `SECRET_EXPOSURE_STATUS.md` indica `UNKNOWN (requires operator confirmation)`. Sin constancia explícita de rotación. | Ejecución no autorizada de endpoints internos `/api/cron/*`. |

**Nota:** No se ha inferido rotación para Supabase, Stripe ni CRON a partir de la rotación de Google. Cualquier rotación pendiente requiere un plan coordinado y autorización expresa del operador.
