# PHASE 10C — PHASE 10B HANDOFF

**Handoff Status:** **BLOCKED** — Cannot hand off to Phase 10B (Phases D–F) until the operator:
1. Installs the verified authoritative root CA into Windows Trusted Root Certification Authorities.
2. Restores `git config --global http.sslverify true`.
3. Completes `gh auth refresh -h github.com`.
