# SEC-03 G6/G8 PostgreSQL 15 Test Harness (Isolated & Disposable)

## Prerrequisitos
- Instancia **PostgreSQL 15** nueva, aislada, vacía (`sec03_test`) y desechable en puerto `54399`.
- **PROHIBIDO** apuntar a Production (`xbledhifomblirxurtyv`), DEVELOP (`wdxdxwwnvaekpttvchpy`), `supabase.co`, o a los contenedores protegidos (`getxo-sec-test:54322`, `agenc-ia-pg-test:54329`).
- **PROHIBIDO** usar túneles locales o proxies que redirijan `127.0.0.1:54399` fuera del entorno local.
- Variable de entorno `SEC03_TEST_PG_URL` apuntando exclusivamente a `localhost` / `127.0.0.1`, puerto `54399`, base `sec03_test` y sin SSL remoto.

## Limitaciones frente a Supabase real
- `auth.uid()` es un stub controlado por sesión (`current_setting('test.auth_uid', true)`), no un JWT firmado por GoTrue/PostgREST.
- Las RPCs se reasignan al rol dedicado no-privilegiado `sec03_rpc_owner` (`NOLOGIN NOSUPERUSER NOBYPASSRLS`) para no depender de `postgres` superusuario.
- No simula políticas RLS completas de Supabase ni PostgREST; prueba `SET ROLE` (`anon`, `authenticated`, `service_role`), `SECURITY DEFINER`, `search_path`, ACLs, contratos de error y concurrencia real con barrera de sincronización.

## Ejecución (solo tras autorización explícita)
```powershell
$env:SEC03_TEST_PG_URL = "postgresql://postgres:REDACTED@127.0.0.1:54399/sec03_test"
node scripts/sec03-pg-test/run_g6_g8.mjs
```

## Limpieza (solo recursos de este harness)
Eliminar únicamente el contenedor/volumen/red efímero creado para `sec03_test` (nunca `docker compose down` global ni `prune`).
