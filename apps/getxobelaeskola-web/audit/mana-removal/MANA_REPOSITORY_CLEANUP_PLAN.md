# MANA REPOSITORY CLEANUP PLAN

**Repository:** `C:\Users\User\Desktop\agenc-ia`  
**Branch:** `develop`  
**HEAD:** `814bdd41232830c5a4e7b12b59f15593224b3679`  
**Date:** 2026-12-24

---

## 1. Git Safety State

- The working tree has pre-existing user modifications across workflows, `.agent/`, and `apps/getxobelaeskola-web/`.
- **Rule:** Do NOT run `git reset`, `git clean`, `git stash`, or `git checkout` over modified files.

## 2. Proposed Operational Removals (Phase 2)

| Target | Classification | Action |
| :--- | :--- | :--- |
| `apps/mana-congelados/` | Obsolete code | Delete directory |
| `debug_getxo_manafish.js` | Obsolete code + secret exposure | Delete file (not in Git history) |
| `infra/workflows-templates/deploy-manafish.yml` | Obsolete deployment template | Delete file |
| `package.json` (`"dev:mana"`) | Obsolete workspace script | Remove script line |
| `apps/getxobelaeskola-web/src/app/[locale]/tienda/page.tsx:125` | Cosmetic comment (`Mana Fish Style`) | Optional removal |

## 3. Preserved Historical Evidence

- `apps/getxobelaeskola-web/MASTER_HANDOVER.md` (historical reference)
- Production migration history (`20260315153235`, `20260315170000`, `20260315170001`)

## 4. Secret Exposure Assessment

- `debug_getxo_manafish.js` contains a hardcoded service-role key for `xbledhifomblirxurtyv`.
- `git log` confirmed `debug_getxo_manafish.js` is **untracked** (not committed to Git history).
- **Recommendation:** Rotate the `xbledhifomblirxurtyv` service-role key in Supabase Dashboard as a precaution, and delete `debug_getxo_manafish.js` in Phase 2.
