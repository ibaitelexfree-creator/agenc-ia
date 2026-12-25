# PHASE 23 — DELIVERABLE E: OPERATOR PROVISIONING RUNBOOK

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Note:** Execute in an operator PowerShell terminal **outside** the Antigravity sandbox. Never paste passwords or tokens into chat.

---

## 1. Prerequisites & Software
- Docker Desktop running on Windows.
- Local-only synthetic password placeholder: `<LOCAL_TEST_PASSWORD>`.

## 2. Provisioning Commands (Classified by Safety)

### A. Non-Destructive Container Start (Localhost Only)
```powershell
docker run --name getxo-sec-test -e POSTGRES_PASSWORD=<LOCAL_TEST_PASSWORD> -p 127.0.0.1:54322:5432 -d postgres:15
```

### B. Database Creation
```powershell
docker exec -i getxo-sec-test psql -U postgres -c "CREATE DATABASE getxo_sec_test;"
```

### C. Read-Only Identity & Version Verification
```powershell
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "SELECT version(), current_database(), inet_server_addr(), inet_server_port();"
```

### D. Extension & Role Setup (SQL Execution)
```powershell
docker exec -i getxo-sec-test psql -U postgres -d getxo_sec_test -v ON_ERROR_STOP=1 -c "CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;"
```

### E. Destructive Cleanup (Only After Testing Completes)
```powershell
docker rm -f getxo-sec-test
```
