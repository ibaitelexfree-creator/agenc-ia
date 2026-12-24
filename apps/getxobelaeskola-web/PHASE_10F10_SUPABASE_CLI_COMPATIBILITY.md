# PHASE 10F-10 — SUPABASE CLI COMPATIBILITY

- **Local Supabase CLI:** Not installed (`npx supabase --version` failed).
- **Local Docker:** Not running (`docker info` failed).
- **CLI Behaviour Note:** Supabase CLI requires unique 14-digit `YYYYMMDDHHMMSS` prefixes; duplicate prefixes and 8-digit `20260222_*` prefixes will fail or conflict on `supabase db push` / `supabase migration up`.
