# MANA PHASE 2 EXECUTION PLAN

**Status:** AWAITING EXPLICIT USER APPROVAL

---

## 1. Execution Sequence

1. **Final Review:** Confirm backup `mana_data_backup.json` (389 rows) and compensating SQL.
2. **Production DB Cleanup:** Apply `20261224000000_remove_mana_congelados_tables.sql` to `xbledhifomblirxurtyv`.
3. **Storage Cleanup:** Delete empty `branches` bucket in `xbledhifomblirxurtyv`.
4. **Repository Cleanup:** Delete `apps/mana-congelados/`, `debug_getxo_manafish.js`, `infra/workflows-templates/deploy-manafish.yml`, and `"dev:mana"` from `package.json`.
5. **Verification:** Confirm Getxo production app, `wdxdxwwnvaekpttvchpy` (DEVELOP), and shared services (PostgreSQL, Redis, Qdrant, n8n) remain intact.
6. **Credential Rotation (Recommended):** Rotate `xbledhifomblirxurtyv` service-role key exposed in `debug_getxo_manafish.js`.
