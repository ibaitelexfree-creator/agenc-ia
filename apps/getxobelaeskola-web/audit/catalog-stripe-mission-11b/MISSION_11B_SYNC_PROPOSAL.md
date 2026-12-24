# MISSION 11B — SYNC PROPOSAL (Propuesta Sin Ejecutar)

**Fuente de verdad comercial:** **DEVELOP** (pendiente de merge a producción).  
**Estado:** Propuesta pendiente de revisión y aprobación expresa del usuario antes de **MISSION 12**.

1. **Qué gestionar en Stripe Catalog:** Membresía (`MEMBERSHIP-SOCIO`), productos físicos de `/tienda` (cuando tengan checkout) y bonos/cursos principales si se desea trazabilidad por Product ID.
2. **Qué mantener con `price_data` dinámico:** Alquileres con combinaciones variables de duración/patrón/descuento socio, o mantener `metadata.catalog_key` estable para evitar explosión de Price IDs.
3. **Prevención de duplicados:** Usar `metadata.catalog_key` único (ej. `RENTAL-J80-PATRON`) y nunca eliminar Price IDs en uso.
4. **Conectar `/tienda`:** Requiere implementar ruta de checkout dedicada antes de sincronizar sus productos como comprables.
