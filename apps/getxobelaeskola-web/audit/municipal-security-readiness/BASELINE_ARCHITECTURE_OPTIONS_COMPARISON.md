# BASELINE ARCHITECTURE OPTIONS COMPARISON

**Proyecto:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Fecha:** 2026-12-24  
*(Escala 0.0–10.0; en riesgo de ejecución, 10.0 = menor riesgo)*

| Opción | Seguridad | Reproducibilidad | Riesgo de Ejecución | Resumen |
|---|---|---|---|---|
| **A. Reparar secuencia existente** | 7.0 | 6.5 | 3.5 | Alto riesgo de divergencia con Production (`60` ya aplicadas). |
| **B. Baseline verificado + migraciones posteriores separadas** | **9.0** | **9.5** | **8.0** | **Recomendada una vez completada la inspección de esquema de Production.** |
| **C. Bootstrap específico DEVELOP/local desde esquema remoto** | 8.5 | 8.5 | 7.5 | Viable para DEVELOP/local sin tocar Production, pero requiere esquema verificado. |
| **D. Mantener secuencia actual y corregir incrementalmente** | 5.0 | 3.0 | 2.0 | Inviable en limpio (`niveles_formacion`, `profiles`, `reservas_alquiler`). |
