# PHASE 05C.3 - euskalmet_alerts SERIALIZATION FIX (LOCAL TESTS)
Timestamp: 2026-12-20 22:05 +07
Mode: local analysis + staged read-only pre-flight. NO database connection, NO DDL, NO VPS config change.

## Proposed fix (NOT applied to the VPS)
File: phase05_reports/phase05c3/sync-environmental-data.PROPOSED.js (copy). Single-line change, line 51:
  before: ['euskalmet_alerts', alerts]
  after:  ['euskalmet_alerts', JSON.stringify(alerts)]
The proposed file differs from the original copy in exactly one line (test-verified). The VPS script (sha256 30da44ff...d17) is untouched. Note: the local ORIGINAL copy was re-encoded when saved (hash differs); before any deployment the patch must be applied to the VPS file itself, preserving its line endings.

## Local test (node phase05_reports/phase05c3/serialization-test.js, pg 8.19.0 = VPS version)
| Case | Original param sent | Proposed param sent | Result |
|---|---|---|---|
| empty array [] | {} (valid JSON but WRONG type: object) | [] | PASS, proposed correct |
| array of 2 alert objects (with quotes/backslashes) | {"{\"level\":...}", ...} (INVALID JSON) | valid JSON array, round-trips identically | PASS |
| plain object (weather_current, sea_state, aemet) | valid JSON object | unchanged | PASS (no change needed) |
- After JSON.parse the proposed value is an Array, so route.ts Array.isArray(alerts) filter keeps working.
- Confirms the Phase 05C.2 hypothesis: original code writes {} for no alerts and an invalid-JSON literal for non-empty alerts (PostgreSQL would reject it with 22P02 on jsonb).
- Limitation: PostgreSQL's own jsonb parser was approximated with JSON.parse; no database contacted, nothing written to Supabase.
- Other parameters: station/numeric values are scalar; weather object and sea_state object serialize correctly.
Deployment (needs your separate authorization): backup the script, apply the one-line change on the VPS, node --check, observe one cron cycle.
Result: PASS (local). Remote deployment: NOT AUTHORIZED.
