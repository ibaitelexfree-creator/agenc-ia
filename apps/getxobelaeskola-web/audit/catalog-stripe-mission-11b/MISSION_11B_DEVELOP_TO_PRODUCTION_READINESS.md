# MISSION 11B — DEVELOP_TO_PRODUCTION_PROMOTION_READINESS

**Confirmación:** Los precios comerciales de referencia proceden de **DEVELOP** (`develop` branch). Producción **NO** se ha modificado ni debe usarse como fuente de verdad.

## Condiciones y Dependencias antes del Merge a Producción
1. Conectar y verificar el nuevo proyecto **Supabase DEVELOP** (`getxobelaeskola-develop`) y aplicar migraciones pendientes.
2. Completar el inventario dinámico de `cursos`, `ediciones_curso` y `tipos_bono` desde Supabase DEVELOP.
3. Verificar **Stripe Sandbox** en modo lectura y ejecutar **MISSION 12** (sincronización aprobada en Sandbox).
4. Validar flujos de checkout, `EUR`, impuestos, imágenes (ej. Gorra Getxo Bela Pro) y traducciones en `https://develop.controlmanager.cloud`.
5. **Bloqueado hasta aprobación del usuario:** `git merge`, `deploy` a producción y cualquier cambio en Stripe Live.
