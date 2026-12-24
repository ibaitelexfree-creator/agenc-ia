# PHASE 10E-4 — UTF-8 ENCODING AUDIT

- **Root Cause:** PowerShell 5.1 `Get-Content` without `-Encoding UTF8` read UTF-8 em dashes (`—`) as Windows-1252, producing `â€”` when written back as UTF-8.
- **Remediation:** Regenerated `PHASE_10E2_COMPLETE_MASTER_REPORT.md` and `PHASE_10E3_COMPLETE_HANDOVER.md` using `Get-Content -Raw -Encoding UTF8` and `Set-Content -Encoding UTF8`.
