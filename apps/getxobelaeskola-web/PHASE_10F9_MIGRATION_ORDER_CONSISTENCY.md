# PHASE 10F-9 — MIGRATION ORDER & CONSISTENCY

- **8 Duplicate Timestamp Groups:** `20240101000003` (2), `20240101000004` (2), `20240101000032` (2), `20240101000050` (2), `20240523000000` (13), `20260219000000` (2), `20260222` (14, 8-digit prefix), `20260222000000` (4).
- **Risk:** Ordering ambiguity on fresh `supabase db push` unless tested in a disposable Supabase instance first.
