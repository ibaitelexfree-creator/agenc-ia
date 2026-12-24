# PHASE 12A.6 — PG_NET REQUEST/RESPONSE RECONCILIATION

- **Production Supabase Project:** `xbledhifomblirxurtyv`
- **Classification:** `OPERATOR-SUPPLIED VERIFIED` (for totals and ID `2060`) / `UNKNOWN` (for remaining 2,168 responses)

## Reconciliation Table

| Metric | Count | Evidence | Status |
|---|---:|---|---|
| Recorded requests | 2,169 | Operator-supplied (`sync_notion_reservations`: 1,545; `sync_notion_profiles`: 616; `sync_notion_courses`: 8) | Confirmed |
| Responses available | 1 visible | Operator-supplied (`net._http_response` ID `2060`) | Confirmed minimum |
| HTTP 402 responses | 1 identified | Operator-supplied (ID `2060`, `2026-12-19 11:19:44 UTC`) | Confirmed minimum |
| HTTP 401 responses | `UNKNOWN` | No individual response records for other 2,168 requests | `UNKNOWN` |
| HTTP 403 responses | `UNKNOWN` | No individual response records for other 2,168 requests | `UNKNOWN` |
| HTTP 2xx responses | `UNKNOWN` | No individual response records for other 2,168 requests | `UNKNOWN` |
| HTTP 5xx responses | `UNKNOWN` | No individual response records for other 2,168 requests | `UNKNOWN` |
| Missing response records | 2,168 | `2,169 - 1` visible; likely `pg_net` retention/TTL cleanup | `UNKNOWN` |
