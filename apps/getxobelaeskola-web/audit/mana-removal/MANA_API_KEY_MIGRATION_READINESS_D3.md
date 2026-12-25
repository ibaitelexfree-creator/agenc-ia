# MANA API KEY MIGRATION READINESS (D3)

**Proyecto:** Getxo Bela Eskola (`xbledhifomblirxurtyv`)  
**Fecha:** 2026-12-24

---

## 1. Evaluación de Preparación

- **Consumidores identificados (código):** `admin.ts`, `metering.ts`, `api/module/[id]/route.ts`, `client.ts`, `server.ts`, `middleware.ts`, `debug_getxo_manafish.js`.
- **Consumidores desconocidos (sin acceso):** VPS `.env` de producción, GitHub Production Secrets, y credenciales/workflows de n8n.
- **Coexistencia obligatoria:** La migración futura debe crear `sb_secret_...` y `sb_publishable_...` manteniendo activas las claves legacy hasta verificar que VPS y n8n han migrado al 100%.
- **Separación JWT:** No combinar la migración de API keys con la rotación de JWT signing keys.
