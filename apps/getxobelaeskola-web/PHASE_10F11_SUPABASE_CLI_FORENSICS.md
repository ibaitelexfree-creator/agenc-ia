# PHASE 10F-11 — SUPABASE CLI FORENSICS

- **Installed CLI:** Not installed locally (`npx supabase --version` failed).
- **Documented Behaviour:** Supabase CLI expects `<14-digit-timestamp>_<name>.sql` (`YYYYMMDDHHMMSS`). Duplicate timestamps and 8-digit prefixes (`20260222_*`) cause version-key collisions or ordering ambiguity.
