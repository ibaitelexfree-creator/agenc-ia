# PRODUCTION DEFAULT PRIVILEGES AND ROLE ATTRIBUTES

**Target Project:** `xbledhifomblirxurtyv`  
**Date:** 2026-12-24  

## Role Attributes (Q8 — VERIFIED, 5 rows)

- `anon`, `authenticated`, `authenticator`: `rolsuper = False`, `rolbypassrls = False`.
- `postgres`, `service_role`: `rolsuper = False`, `rolbypassrls = True`.

## Default Privileges (Q6 — VERIFIED, 144 rows)

- `pg_default_acl` returned `144` ACL entries in `public` and `storage` (Supabase default schema grants to `anon`/`authenticated`/`service_role` on future objects).
