# PHASE 10F-15 — SUPABASE CLI 3.7.0 COMPATIBILITY
- Supabase CLI `3.7.0` removed `[inbucket]` and replaced it with `[local_smtp]` (Mailpit/local SMTP).
- Replacing `[inbucket]` with `[local_smtp]` preserves `enabled = true` and `port = 54324`.
