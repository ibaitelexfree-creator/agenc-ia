# MISSION 10B — CORRECTED ROTATION RUNBOOK

**Estado:** **BLOCKED — AWAITING EXPLICIT USER AUTHORIZATION**  
**Regla de oro de Rollback:** **La clave antigua expuesta NO debe reactivarse nunca como rollback.** Ante un fallo, detener la progresión, corregir la configuración con la nueva credencial o generar una nueva credencial segura.

---

## 1. Orden Recomendado de Rotación y Justificación
1. **Verificación previa obligatoria (Operador):** Confirmar separación de proyectos Supabase, endpoints Stripe Test/Live y consumidores `n8n`/cron.
2. **`CRON_SECRET`:** Impacto acotado a comunicación interna VPS/`n8n` → Next.js.
3. **`STRIPE_WEBHOOK_SECRET` (Test):** Independiente de la API Key; se valida por endpoint (`https://develop.controlmanager.cloud/api/webhook`).
4. **`STRIPE_SECRET_KEY` (Test):** Separada estrictamente de Live Secret Key.
5. **`SUPABASE_SERVICE_ROLE_KEY` (DEVELOP):** Mayor criticidad (bypass RLS); ejecutar solo tras confirmar `SEPARATE PROJECTS CONFIRMED`.

---

## 2. Actualización Segura de `getxo-web-develop-live` (Sin Docker Compose)
El `docker-compose` del VPS tiene referencias defectuosas a `Dockerfile.develop` y `.env` y **no debe utilizarse**. Procedimiento futuro (pendiente de autorización):
1. Actualizar las variables en `/root/getxo-develop.env` (`chmod 600`) sin imprimir valores en shell/historial.
2. Crear un **contenedor candidato controlado** con la misma imagen/digest que `getxo-web-develop-live`, pasando `--env-file /root/getxo-develop.env` en red `n8n_default` (sin colisionar con el router Traefik `getxo-dev` hasta validar).
3. Validar el candidato internamente (healthcheck y endpoints).
4. Realizar el cambio de tráfico reversible en DEVELOP hacia el candidato y conservar `getxo-web-develop-backup` y el contenedor anterior hasta completar todas las pruebas.
5. Verificar que `n8n`, `PostgreSQL`, `Redis`, `Traefik` y **Producción** no se ven afectados.

---

## 3. Rollback Seguro (Sin Claves Comprometidas)
- Si una credencial nueva falla tras actualizar `/root/getxo-develop.env`:
  1. Detener la rotación de las siguientes credenciales.
  2. No restaurar la clave expuesta.
  3. Verificar sintaxis/inyección en `/root/getxo-develop.env` y recargar el candidato.
  4. Si la clave nueva fuera inválida en el proveedor, generar otra clave nueva en el panel oficial.
