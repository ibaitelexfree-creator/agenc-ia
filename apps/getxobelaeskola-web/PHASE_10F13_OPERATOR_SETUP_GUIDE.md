# PHASE 10F-13 — OPERATOR SETUP GUIDE

1. Start **Docker Desktop** on Windows.
2. Install Supabase CLI:
   ```powershell
   npm install -g supabase
   ```
3. Verify:
   ```powershell
   docker info --format '{{.ServerVersion}}'
   supabase --version
   ```
4. Cleanup after Phase 10F-12: `supabase stop --no-backup`
