# URGENT SECURITY REMEDIATION — TEST RESULTS

**Fecha:** 2026-12-24  
**Decisión global:** `PARTIAL` (G6 y G8 `BLOCKED`)

## Comandos ejecutados y resultados reales

### 1. Tests estáticos Vitest
```powershell
npx vitest run src/lib/security/urgent-production-remediation.test.ts
```
- **Exit code:** `0`
- **Resultado:** `1 passed (1)` — `5 passed (5)` tests en `src/lib/security/urgent-production-remediation.test.ts`.
- **Alcance:** Aserciones estáticas sobre el archivo SQL local. **No** sustituye pruebas reales en PostgreSQL.

### 2. Hash SHA256 del SQL final
```powershell
Get-FileHash -Algorithm SHA256 supabase/migrations/20261224000000_urgent_production_security_remediation.sql
```
- **Exit code:** `0`
- **SHA256:** `DDD5850D121F685429D18E594A45E9AA8F44458017CEE891E9E4ED57404A92FB`

### 3. Controles no ejecutados (BLOCKED)
- **G6 / G8 (PostgreSQL desechable autorizado):** `BLOCKED` — No existe PostgreSQL desechable autorizado accesible; prohibido tocar `getxo-sec-test` y `agenc-ia-pg-test` o entornos remotos.
