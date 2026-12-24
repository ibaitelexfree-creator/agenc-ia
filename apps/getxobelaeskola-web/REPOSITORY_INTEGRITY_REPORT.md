# REPOSITORY INTEGRITY REPORT

## Gate Result: **PASS**

- **`git diff --check`:** Exit code `0` (no whitespace/conflict markers).
- **Secret Scanner (`node ../../scripts/secret-scan.mjs`):** Exit code `0` (`4545` tracked files checked, `0` findings).
- **Protected Module SHA-256 Hashes:**
  - `src/lib/auth-guard.ts`: `3A57C33B2C2D99AA1FF24B80AF19C104B9CF881F855C675EC7FE56FDEA5C58A4`
  - `src/lib/security/url-validator.ts`: `A98AECBDC0A998A7973D17D415FAEE4D0C84359F251A4C89D47CF419C93458EC`
  - `src/lib/supabase/env-validation.mjs`: `7882DB2354C3DD8C05ABE7EF32DFB8ABC52CD74C647EE4E1415CF3708A0A8E0A`
  - `src/middleware.ts`: `8C01E20EFBCDC65C30B9B371E48DD7EB2B7B4979A88F12C9D084F5B0D733C32F`
  - `next.config.mjs`: `CA7F08432DC7A14C676462ECACDA209226B65DEAF98231AA8E9D01932F0A6459`
- **SQLite Backups:** Present (`database.sqlite`, `v3_orchestration.sqlite`, `orchestration/storage/backups/v3_orchestration.sqlite*`).
