# PHASE 10F-8 — ORDERED MIGRATION PLAN

- **Phase A:** Operator creates dedicated DEVELOP Supabase project.
- **Phase B–C:** Apply 116 migrations, RLS, Storage, Auth redirect URLs.
- **Phase D–E:** Provision DEVELOP credentials & restore `/opt/getxo-production/getxo-develop/.env`.
- **Phase F–G:** Validate isolation & obtain push/deploy authorization.
- **Phase H–K:** Deploy DEVELOP, verify runtime isolation (`<dev-ref>` != `xbledhifomblirxurtyv`), run synthetic tests, confirm production unchanged.
