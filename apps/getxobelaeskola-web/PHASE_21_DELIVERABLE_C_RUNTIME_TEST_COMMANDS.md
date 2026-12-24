# PHASE 21 — DELIVERABLE C: RUNTIME TEST COMMANDS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Note:** All database commands target the isolated `getxo_sec_test` database on `127.0.0.1:54322`.

---

## 1. Operator-Executable Commands (Outside Sandbox)

### 1.1 Start Isolated Container
```powershell
docker run --name getxo-sec-test -e POSTGRES_PASSWORD=test_only_local -p 127.0.0.1:54322:5432 -d postgres:15
```

### 1.2 Create Disposable Database & Verify Version / Identity
```powershell
docker exec -i getxo-sec-test psql -U postgres -c "CREATE DATABASE getxo_sec_test;"
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "SELECT version(), current_database(), inet_server_addr(), inet_server_port();"
```

### 1.3 Extension & Role Verification
```powershell
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "CREATE EXTENSION IF NOT EXISTS pgcrypto; SELECT extname, extversion FROM pg_extension WHERE extname IN ('pgcrypto', 'pg_net');"
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated', 'service_role');"
```

### 1.4 Migration Execution (After Baseline Schema)
```powershell
Get-Content supabase/migrations/20260401000000_security_remediation_rls.sql | docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1
Get-Content supabase/migrations/20260401000001_security_remediation_rpc_and_integrity.sql | docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1
Get-Content supabase/migrations/20260402000000_mission13_db_remediation.sql | docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1
Get-Content supabase/migrations/20260403000000_notion_m2m_idempotency.sql | docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1
Get-Content supabase/migrations/20260403000001_notion_m2m_trigger_candidate.sql | docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1
```

### 1.5 RLS & RPC Authorization Tests
```powershell
Get-Content supabase/tests/mission08_rls_and_rpc_security.sql | docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1
```

### 1.6 Grant Verification (`public.notion_m2m_events`)
```powershell
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "SELECT grantee, privilege_type FROM information_schema.role_table_grants WHERE table_schema = 'public' AND table_name = 'notion_m2m_events' ORDER BY grantee, privilege_type;"
```

### 1.7 Idempotency & Concurrent Replay Tests (SQL)
```powershell
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "INSERT INTO public.notion_m2m_events (event_id, source_table, operation, record_id, status, expires_at) VALUES ('11111111-1111-4111-8111-111111111111', 'cursos', 'UPDATE', 'rec_1', 'processing', NOW() + INTERVAL '1 hour') ON CONFLICT (event_id) DO NOTHING;"
```
*(Run twice or concurrently; second insert must affect `0` rows.)*

### 1.8 HMAC Compatibility Check (SQL vs Node.js)
```powershell
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "SELECT encode(hmac(convert_to('POST' || E'\n' || '/api/internal/notion-m2m/sync' || E'\n' || '1700000000' || E'\n' || '11111111-1111-4111-8111-111111111111' || E'\n' || '{\"eventType\":\"db.record.changed\"}', 'UTF8'), convert_to('test_secret_minimum_32_characters_long', 'UTF8'), 'sha256'), 'hex');"
```

### 1.9 Cleanup
```powershell
docker rm -f getxo-sec-test
```

---

## 2. Antigravity-Executable Commands (Once Environment Is Available)

If `psql` or `DATABASE_URL` becomes accessible inside the workspace:
- `npx vitest run src/lib/security/mission13-db-remediation.test.ts`
- `npx vitest run src/lib/security/mission07-security.test.ts`
- `npx vitest run src/lib/security/api-payment-remediation.test.ts`
