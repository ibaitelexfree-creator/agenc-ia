# MISSION 11 — CATALOG AUDIT REPORT (Web → Stripe Sandbox)

**Fecha:** 2026-12-23T23:32:34+07:00  
**Proyecto:** Getxo Bela Eskola (`ibaitelexfree-creator/agenc-ia`, rama `develop`, `apps/getxobelaeskola-web`)  
**Estado Global:** **PARTIAL** (auditoría de código y rutas web completa; catálogo live de Supabase y Stripe Sandbox `NOT VERIFIED` por ausencia de credenciales en local).

---

## 1. Resumen Ejecutivo
- **Modelo comercial actual:** La aplicación **no utiliza `price_...` IDs fijos** de Stripe en el checkout. Todas las rutas de pago (`checkout/route.ts`, `checkout/rental/route.ts`, `checkout/bono/route.ts`, `membership/subscribe/route.ts`) construyen **`price_data` dinámico** en el servidor en `EUR` (céntimos).
- **Único ID Stripe explícito en código:** `prod_TyXb9W8QGiDJPw` (en `metadata.stripe_product_id` de `src/app/api/membership/subscribe/route.ts`, línea 68).
- **Stripe Sandbox:** `STRIPE_SECRET_KEY=NOT_SET` en local → **NOT VERIFIED**. **Stripe Live:** No consultado ni modificado.

---

## 2. Cobertura de Rutas y Fuentes de Datos

| Ruta Web | Categoría | Fuente principal | Estado de extracción | Observaciones |
| :--- | :--- | :--- | :--- | :--- |
| `/[locale]/courses` | Cursos | Supabase (`categorias`, `cursos`, `ediciones_curso`) | **PARTIAL** | Contenido dinámico en BD; checkout vía `price_data`. |
| `/[locale]/rental` | Alquileres | Supabase (`servicios_alquiler`) + `src/lib/rentalPricing.ts` | **PASS** (config) | `RENTAL_PRICING_CONFIG` define tarifas, tripulación y fianzas. |
| `/[locale]/tienda` | Material / Productos | Estático en `src/app/[locale]/tienda/page.tsx` | **PASS** | Productos estáticos; sin checkout Stripe conectado. |
| `/[locale]/material` | Material (Maqueta) | `src/components/material-demo/materialDemoData.ts` | **PASS** | Maqueta UI interactiva; no conectada a checkout. |
| `/[locale]/experiences` | Experiencias | `src/app/[locale]/experiences/page.tsx` | **PARTIAL** | Revisado a nivel de ruta. |
| `/api/checkout/bono` | Bonos de horas | Supabase (`tipos_bono`) | **PASS** (flujo) | Checkout dinámico vía `price_data`. |
| `/api/membership/subscribe` | Membresía Socio | Hardcoded `2000` céntimos/mes | **PASS** | `20 EUR/mes` recurrente (`prod_TyXb9W8QGiDJPw`). |

---

## 3. Discrepancias y Riesgos Principales
1. **Desacoplamiento Web ↔ Stripe Catalog:** Al usar `price_data` dinámico, Stripe no mantiene un catálogo centralizado de productos/precios sincronizado con Supabase ni con `tienda/page.tsx`.
2. **Productos sin imagen o sin checkout:** En `tienda/page.tsx`, la Gorra Getxo Bela Pro tiene `image: ""` y ninguno de los productos de `/tienda` tiene flujo de checkout Stripe implementado.
3. **Alquileres:** `RENTAL_PRICING_CONFIG` en `src/lib/rentalPricing.ts` contiene fallbacks genéricos (`alquiler-j80`, `alquiler-raquero`, `alquiler-raquero-omega`) junto a variantes con/sin patrón; si se sincroniza a Stripe, deben mapearse sin duplicar.
