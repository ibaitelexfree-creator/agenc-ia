# PHASE 10F-17 — REMEDIATION OPTIONS
- **Option A (Stop `getxo-sec-test`):** Reversible, 0 config changes, requires explicit authorization since purpose is UNKNOWN.
- **Option B (Change `db.port = 54332` in `supabase/config.toml`):** **RECOMMENDED** — Zero interruption to `getxo-sec-test`, 1-line reversible edit, < 5 min.
- **Option C (Separate isolated project):** Unnecessary overhead.
