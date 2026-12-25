# PHASE 11B — POSTGRESQL ISOLATION VERIFICATION

- **Docker:** `Docker version 29.7.2` available locally.
- **`psql`:** Not installed on Windows host.
- **Status:** **BLOCKED** for full Supabase/PostgreSQL bootstrap because `AUTHORITATIVE SCHEMA SOURCE NOT ESTABLISHED` (`servicios_alquiler` / `reservas_alquiler` missing `CREATE TABLE`) and `mission08_rls_and_rpc_security.sql` requires Supabase `auth.users` + `anon` role + base tables.
