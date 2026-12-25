# MANA PRODUCTION FORENSIC REAUDIT

**Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Mode:** STRICTLY READ-ONLY  
**Date:** 2026-12-24

---

## 1. Revalidated Table Inventory & Ownership

| Table | Schema | Row Count | RLS Enabled | Policies | Triggers | External FKs | Views Referencing | Ownership |
| :--- | :--- | ---: | :---: | ---: | ---: | ---: | ---: | :--- |
| `public.products` | `public` | 42 | Yes | 1 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| `public.product_translations` | `public` | 210 | Yes | 1 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| `public.branch_prices` | `public` | 126 | Yes | 1 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| `public.tenants` | `public` | 1 | Yes | 1 | 0 | 0 | 0 | **EXCLUSIVELY MANA** (`ManA Frozen Foods`, slug `mana`) |
| `public.branches` | `public` | 3 | Yes | 1 | 0 | 0 | 0 | **EXCLUSIVELY MANA** (`songkhla`, `bangkok`, `trang`) |
| `public.orders` | `public` | 2 | Yes | 0 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| `public.order_items` | `public` | 5 | Yes | 0 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| `public.reviews` | `public` | 0 | Yes | 0 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| `public.posts` | `public` | 0 | Yes | 1 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| `public.post_translations` | `public` | 0 | Yes | 1 | 0 | 0 | 0 | **EXCLUSIVELY MANA** |
| **Total** | | **389** | | | | | | |

---

## 2. Generic Table Name Scrutiny (`products`, `posts`, `branches`)

- All three were created by `20260315153235_create_mana_congelados_schema` and `20260315170000_missing_mana_tables`.
- `getxobelaeskola-web/src/` has **0** `.from(...)` queries against any of these 10 tables.
- **0** external foreign keys and **0** views in `public` reference them.
- `public.tenants` contains only `ManA Frozen Foods` (`mana`); `public.branches` contains only `songkhla`, `bangkok`, `trang`.
