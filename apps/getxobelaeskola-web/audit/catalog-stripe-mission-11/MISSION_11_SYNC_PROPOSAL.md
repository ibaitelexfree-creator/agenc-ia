# MISSION 11 — SYNC PROPOSAL (NO EJECUTAR)

**Estado:** Propuesta pendiente de revisión y aprobación expresa del usuario para **MISSION 12**.  
**Confirmación:** Ninguna acción de sincronización ha sido ejecutada.

---

## Acciones Propuestas
1. **`MEMBERSHIP-SOCIO` (`prod_TyXb9W8QGiDJPw`):** `MANUAL_REVIEW` — Verificar en Stripe Sandbox si `prod_TyXb9W8QGiDJPw` existe y tiene precio recurrente de `20 EUR/mes`. No eliminar ni sustituir.
2. **Alquileres (`RENTAL-*`):** `CREATE_PRODUCT` / `CREATE_PRICE` (opcional si se migra de `price_data` dinámico a catálogo Stripe). Riesgo bajo si el checkout sigue usando `price_data` hasta aprobar el cambio.
3. **Material (`/tienda`):** `MANUAL_REVIEW` — Completar imágenes faltantes (ej. Gorra Getxo Bela Pro) y decidir si se habilita checkout antes de crear productos en Stripe Sandbox.
4. **Cursos (Supabase `cursos`):** `MANUAL_REVIEW` — Extraer listado completo desde Supabase DEVELOP una vez conectado el nuevo proyecto `getxobelaeskola-develop`.
