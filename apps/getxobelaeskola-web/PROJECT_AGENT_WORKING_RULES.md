# PROJECT AGENT WORKING RULES

> **PERMANENT PROJECT INSTRUCTION:** Every future mission, phase, audit, investigation, remediation task, and project handover MUST inspect and follow this file before beginning work.

## 1. Documentation & Handover Standard
1. **Preserve Individual Reports:** Always generate individual `.md` reports for every deliverable with descriptive filenames, mission/phase identifiers, complete technical findings, evidence, paths, classifications, and recommendations. Never overwrite previous mission evidence.
2. **Mandatory Consolidated Handover (`PHASE_XX_COMPLETE_HANDOVER.md`):** Every mission MUST generate one consolidated Markdown file (`PHASE_XX_COMPLETE_HANDOVER.md`) containing the **FULL CONTENT** of every individual Markdown report generated for that mission (not a summary or links).
   - Required sections: (1) Mission overview, (2) Executive decision, (3) Individual report contents, (4) Technical evidence, (5) Test results, (6) Identified problems, (7) Remediation plans, (8) Dependencies and blockers, (9) Project progress dashboard, (10) Remaining engineering estimates, (11) Next mission recommendations, (12) Deployment authorization status.
3. **Synchronization:** If any individual report is updated, regenerate `PHASE_XX_COMPLETE_HANDOVER.md` so both remain synchronized.
4. **Executive Report Confirmation:** Every future mission's final executive report must explicitly state that `PROJECT_AGENT_WORKING_RULES.md` was followed.

## 2. Project Status & Blocker Carry-Forward
- **Engineering Completion:** 78% (inherited estimate; do not inflate without evidence).
- **Production Certification:** 0%.
- **Current Blockers:**
  - Phase 10F: **BLOCKED** (`/opt/getxo-production/.env.develop` missing).
  - Phase 11A–11C: **BLOCKED** (`AUTHORITATIVE SCHEMA SOURCE NOT ESTABLISHED`; real PostgreSQL RLS **NOT TESTED**).
  - Remote Linux CI: **BLOCKED** (`gh` auth + Windows TLS).
- **Deployment Authorization:** DEVELOP deployment **NOT AUTHORIZED**; Production deployment **NOT AUTHORIZED**.
