# HANDOFF — MISSION 10.1

## Immediate Next Actions (Outside Sandbox)
1. **Execute Fresh Clone Recovery** using the procedure in `GIT_RECOVERY_REPORT.md` to replace the corrupted `.git` packfile.
2. **Stage & Commit** the 5 untracked source modules (`FullIntlLayout.tsx`, `BlogThumbnail.tsx`, `oauth-redirect.ts`, `session-hint.ts`, `env-validation.mjs`), the `deploy-develop.yml` fix, and the 4 Telegram token remediations.
3. **Untrack Sensitive Local State** (`.n8n_local/`, `*.sqlite*`, `*.db`) via `git rm --cached` and `.gitignore`.
4. **Quarantine/Delete** `apps/getxobelaeskola-web/staging_bundle.tar.gz` and rotate `.env.local` + exposed Telegram bot tokens.
5. **Run `npm audit`** in an environment with registry access.
6. **Do NOT start Mission 11** until Gate 1 passes on the recovered repository.
