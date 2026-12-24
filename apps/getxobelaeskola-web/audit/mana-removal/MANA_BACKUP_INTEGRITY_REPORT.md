# MANA BACKUP INTEGRITY REPORT (G4 PASSED — SHA-256 VERIFIED)

**Date:** 2026-12-24  
**Source:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Backup Location:** `C:\Users\User\.gemini\antigravity\brain\d9c814f7-8196-4669-8e04-ef2a81faac34\scratch\mana_backup_20261224\mana_data_backup.json`  
**Backup File SHA-256:** `57df8671b2930ee1872bceafc33b11a1b47ac962f3fe311c18a0f164604c2071`

---

## 1. Isolated PostgreSQL Restoration & Checksum Verification (Gate G4)

- **Status:** **PASS**
- **Environment:** Ephemeral Docker container `mana-g4-checksum-test` (`postgres:17-alpine`, Docker `29.7.2`, database `mana_checksum_test`, `127.0.0.1:55433:5432`).
- **Restore Command:** `docker exec -i mana-g4-checksum-test psql -U postgres -d mana_checksum_test -v ON_ERROR_STOP=1`
- **PostgreSQL Exit Code:** `0`
- **Overall Canonical SHA-256 (Original):** `4110be2447e90ae5c4cd884b1785c9b5458f70a0e0e5ed860a803e15358f19b8`
- **Overall Canonical SHA-256 (Restored):** `4110be2447e90ae5c4cd884b1785c9b5458f70a0e0e5ed860a803e15358f19b8`
- **Overall Match:** **PASS (`True`)**

---

## 2. Per-Table & Per-Record SHA-256 Reconciliation

| Table | Orig | Rest | Matched | Identical | Diff | Table SHA-256 (Orig == Rest) |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| `tenants` | 1 | 1 | 1 | 1 | 0 | `b3f00365793c7b6e4400cbada87ac7e48ea23b426919153767094f595068330d` |
| `branches` | 3 | 3 | 3 | 3 | 0 | `578e86cbd73ad5c519ffd7390b6435f1b72d4b683083e702e64f6351a17ac087` |
| `products` | 42 | 42 | 42 | 42 | 0 | `da37ef368ecefaac58068b041f5882bd8fb8caa7419c2eeccfd9e710214bb6d4` |
| `product_translations` | 210 | 210 | 210 | 210 | 0 | `c30fd1b38815bd34b7ecd7c32fb175ea2867f1d16fe3035636ca438c8dac4919` |
| `branch_prices` | 126 | 126 | 126 | 126 | 0 | `a4acfb0848560f26b3b2fdd8316042d8814144dcabc279b27607b134bf39008d` |
| `orders` | 2 | 2 | 2 | 2 | 0 | `758073df3ce284450f416339d8be3bf93f4481e11fc32f0682a905047c963ac0` |
| `order_items` | 5 | 5 | 5 | 5 | 0 | `c5bd1cf2ebc128545db3ee65ce8b5c5ac681d00e1f9a9082db940f83c1896040` |
| `posts` | 0 | 0 | 0 | 0 | 0 | `EMPTY_TABLE` (schema verified) |
| `post_translations` | 0 | 0 | 0 | 0 | 0 | `EMPTY_TABLE` (schema verified) |
| `reviews` | 0 | 0 | 0 | 0 | 0 | `EMPTY_TABLE` (schema verified) |
| **Total** | **389** | **389** | **389** | **389** | **0** | **100% MATCH** |
