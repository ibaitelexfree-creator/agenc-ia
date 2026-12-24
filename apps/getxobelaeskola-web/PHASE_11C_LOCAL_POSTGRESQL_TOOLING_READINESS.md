# PHASE 11C — LOCAL POSTGRESQL TOOLING READINESS

- **Docker:** `Docker version 29.7.2` available locally.
- **`psql`:** Not installed on Windows host.
- **Safest Disposable Approach:** Run `postgres:15-alpine` (or Supabase CLI local) inside an isolated Docker container with no production network or volumes, executing `psql` inside the container.
