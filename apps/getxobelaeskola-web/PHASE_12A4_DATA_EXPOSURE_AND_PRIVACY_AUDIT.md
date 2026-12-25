# PHASE 12A.4 — DATA EXPOSURE AND PRIVACY AUDIT

- **Trigger Payload:** `supabase_functions.http_request` sends `old_record`, `record`, `type`, `table`, `schema` for `profiles`, `reservas_alquiler`, `cursos`, etc.
- **Exposure:** Transmits full row records (including PII such as names, emails, phones in `profiles` and booking details in `reservas_alquiler`) over HTTP POST to `/api/notion/sync`.
- **Confidence:** `CONFIRMED` (from supplied trigger metadata).
