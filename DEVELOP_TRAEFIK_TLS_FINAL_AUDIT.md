# DEVELOP_TRAEFIK_TLS_FINAL_AUDIT.md

**Fecha y hora local de ejecución:** `2026-12-23T21:17:47+07:00` (`SE Asia Standard Time`)  
**Alcance:** Auditoría read-only local (Windows TLS + código local) + preparación de comandos read-only para Traefik en VPS.  
**Limitación:** Antigravity no tiene acceso SSH al VPS; no se inspeccionaron contenedores, Traefik ni logs remotos.

---

## 1. Diagnóstico TLS en Windows (Ejecución Local Real)
- **Herramienta:** `curl 8.23.0 (Windows) libcurl/8.23.0 Schannel zlib/1.3.2 WinIDN WinLDAP`
- **Comando:** `curl.exe -Iv https://develop.controlmanager.cloud` (sin `-k`)
- **Resultado:**
  - `* Uses proxy env variable https_proxy == 'http://127.0.0.1:54245'`
  - `* CONNECT tunnel established, response 200`
  - `* schannel: SEC_E_UNTRUSTED_ROOT (0x80090325) - The certificate chain was issued by an authority that is not trusted.`
  - `curl: (60) schannel: SEC_E_UNTRUSTED_ROOT (0x80090325)`
- **Fecha/Hora Windows:** `2026-12-23T21:17:47.2384052+07:00` (`SE Asia Standard Time`).
- **Diagnóstico:** El fallo `SEC_E_UNTRUSTED_ROOT` ocurre en Windows `Schannel` al negociar TLS a través del túnel proxy `http://127.0.0.1:54245` (o por raíz/intermedio no confiado en el almacén de Windows / inspección HTTPS del proxy). No indica por sí solo que el certificado del servidor esté mal configurado, ya que desde el VPS `curl` sin `-k` devolvió `HTTP_STATUS=307` y `FINAL_HTTP=200`.

---

## 2. Revisión Local de Código (Google Calendar)
- **Branch / HEAD local:** `develop` @ `814bdd41232830c5a4e7b12b59f15593224b3679` (HEAD histórico en VPS: `d1c2f7db04990f3fd02958e0bc4f95643ac10ccc`).
- **Búsqueda en `src/lib/**/*.ts` y `src/app/**/*.ts`:** No se encontraron referencias locales a `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` ni `GOOGLE_CALENDAR_ID` en el checkout local (`814bdd41`).

---

## 3. Estado de Cada Verificación

| Verificación | Estado | Evidencia |
| :--- | :--- | :--- |
| **TLS Windows (`curl.exe -Iv`)** | **FAIL** | `SEC_E_UNTRUSTED_ROOT (0x80090325)` vía proxy `127.0.0.1:54245` |
| **Google Calendar (ejecutado por usuario en VPS)** | **PASS** *(Usuario)* | `GOOGLE_AUTH=OK`, `CALENDAR_READ=OK`, `EVENTS_RETURNED=0` |
| **HTTP final en VPS (ejecutado por usuario)** | **PASS** *(Usuario)* | `FINAL_HTTP=200 REDIRECTS=1 TOTAL_TIME=0.723809s` |
| **Revisión local código Google Calendar** | **PARTIAL** | No presente en checkout local `814bdd41` |
| **Estado real de Traefik en VPS** | **USER_ACTION_REQUIRED** | Sin acceso SSH desde Antigravity |

---

## 4. Comandos Read-Only Pendientes para el Usuario (Traefik en VPS)
```bash
# 1. Contenedor live running y en red n8n_default
docker ps --filter "name=getxo-web-develop-live" --format "table {{.Names}}\t{{.Status}}\t{{.Networks}}"

# 2. Labels efectivas de Traefik (sin .Config.Env)
docker inspect getxo-web-develop-live --format '{{json .Config.Labels}}'

# 3. Red de Traefik
docker ps --filter "name=traefik" --format "table {{.Names}}\t{{.Status}}\t{{.Networks}}"

# 4. Logs recientes de Traefik para develop.controlmanager.cloud
docker logs --tail 50 traefik 2>&1 | grep -i "develop.controlmanager.cloud" || true

# 5. HTTP 200 y cabecera X-Robots-Tag
curl -sSI -L https://develop.controlmanager.cloud | grep -iE "HTTP/|x-robots-tag"
```
