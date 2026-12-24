# MANA COMPENSATING MIGRATION PROPOSAL (HARDENED)

**Target:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Migration Timestamp:** `20261224000000`  
**Status:** PROPOSED — **NOT APPLIED (Awaiting Human Review)**

---

## 1. Hardening Summary

- **Catalog-Based Preflight:** Replaced regex-only view checks with PostgreSQL system catalog checks (`pg_tables`, `pg_constraint`, `pg_depend`).
- **No `CASCADE`, No `IF EXISTS`:** All 10 `DROP TABLE` statements use default `RESTRICT` behavior.
- **Transaction Atomicity:** Wrapped in `BEGIN; ... COMMIT;`.

---

## 2. Hardened SQL (`20261224000000_remove_mana_congelados_tables.sql`)

```sql
-- Compensating migration to remove Mana Congelados / ManaFish tables
-- Target: xbledhifomblirxurtyv (getxobelaeskola-production)
-- Preserves historical migration records (20260315153235, 20260315170000, 20260315170001)

BEGIN;

DO $$
DECLARE
  v_expected_tables text[] := ARRAY[
    'order_items',
    'orders',
    'branch_prices',
    'product_translations',
    'post_translations',
    'reviews',
    'posts',
    'products',
    'branches',
    'tenants'
  ];
  v_target_oids oid[];
  v_missing_count int;
  v_ext_fk_count int;
  v_ext_dep_count int;
BEGIN
  -- 1. Verify all 10 expected tables exist in public
  SELECT count(*) INTO v_missing_count
  FROM unnest(v_expected_tables) AS t(tbl)
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_tables
    WHERE schemaname = 'public' AND tablename = t.tbl
  );

  IF v_missing_count > 0 THEN
    RAISE EXCEPTION 'Preflight failed: % expected Mana table(s) missing in public schema.', v_missing_count;
  END IF;

  SELECT array_agg(c.oid) INTO v_target_oids
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind = 'r'
    AND c.relname = ANY(v_expected_tables);

  -- 2. Verify no external foreign keys reference any of the 10 tables
  SELECT count(*) INTO v_ext_fk_count
  FROM pg_constraint c
  WHERE c.contype = 'f'
    AND c.confrelid = ANY(v_target_oids)
    AND NOT (c.conrelid = ANY(v_target_oids));

  IF v_ext_fk_count > 0 THEN
    RAISE EXCEPTION 'Preflight failed: % external foreign key(s) reference Mana tables.', v_ext_fk_count;
  END IF;

  -- 3. Verify no external catalog dependencies (views, materialized views, rules, etc.)
  SELECT count(*) INTO v_ext_dep_count
  FROM pg_depend d
  WHERE d.refobjid = ANY(v_target_oids)
    AND d.deptype IN ('n', 'a', 'i')
    AND NOT (d.objid = ANY(v_target_oids))
    AND d.classid IN ('pg_class'::regclass, 'pg_rewrite'::regclass, 'pg_proc'::regclass);

  IF v_ext_dep_count > 0 THEN
    RAISE EXCEPTION 'Preflight failed: % external catalog dependency/dependencies found on Mana tables.', v_ext_dep_count;
  END IF;
END $$;

-- Explicit DROP TABLE statements without CASCADE or IF EXISTS (RESTRICT behavior)
DROP TABLE public.order_items;
DROP TABLE public.orders;
DROP TABLE public.branch_prices;
DROP TABLE public.product_translations;
DROP TABLE public.post_translations;
DROP TABLE public.reviews;
DROP TABLE public.posts;
DROP TABLE public.products;
DROP TABLE public.branches;
DROP TABLE public.tenants;

COMMIT;
```
