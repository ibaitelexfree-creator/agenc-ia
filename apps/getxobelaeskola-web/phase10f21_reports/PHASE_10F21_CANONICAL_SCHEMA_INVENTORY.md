# PHASE 10F-21: CANONICAL SCHEMA INVENTORY

**Scope:** Read-only structural inventory of `C:\Users\User\phase10f21_reports\canonical_schema.sql` (`public` schema only).  
**Methodology:** Automated regex/AST-style line-by-line parsing of DDL statements in `canonical_schema.sql`, cross-checked with targeted counts for constraints and foreign keys.  
**Decision:** **PASS** — Complete inventory of `public` schema objects extracted.

## 1. Exact Counts vs. Parser Estimates
| Object Category | Count | Precision | Notes |
| --- | --- | --- | --- |
| Tables (`public.*`) | 59 | Exact | All standard base tables |
| Partitioned Tables | 0 | Exact | None present |
| Views / Materialized Views | 0 / 0 | Exact | None present |
| Sequences | 0 | Exact | Identity/UUID defaults used |
| Functions | 15 | Exact | 12 `SECURITY DEFINER`, 3 `SECURITY INVOKER` |
| Procedures | 0 | Exact | None present |
| Types / Domains | 0 / 0 | Exact | None present |
| Primary Keys | 59 | Exact | 1 per table |
| Foreign Keys | 61 | Exact | Includes 5 references to `auth.users` |
| Unique Constraints | 33 | Exact | `ADD CONSTRAINT ... UNIQUE` |
| Check Constraints | ~33 | Estimate | `CHECK (` occurrences in DDL |
| Triggers | 16 | Exact | `CREATE TRIGGER` statements |
| RLS-Enabled Tables | 56 | Exact | 3 tables lack `ENABLE ROW LEVEL SECURITY` |
| RLS-Forced Tables | 0 | Exact | No `FORCE ROW LEVEL SECURITY` |
| RLS Policies | 75 | Exact | Across 49 tables (7 RLS tables have 0 policies) |
| Extensions in Dump | 0 | Exact | Excluded by `-n public`; referenced via `extensions.*` |

## 2. Non-Public Schema Dependencies Represented in Dump
Although `-n public` excludes non-public DDL, the `public` schema explicitly depends on:
- `auth.uid()` — 43 occurrences (RLS policies & functions)
- `extensions.uuid_generate_v4()` — 8 occurrences (column defaults)
- `supabase_functions.http_request` — 7 occurrences (webhook triggers)
- `auth.users` — 5 occurrences (foreign keys)
- `auth.role()` — 2 occurrences (RLS policies)

## 3. Limitations
- Grants, owners, and non-public schema definitions are absent from this dump and cannot be inventoried.

## 4. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase B: Canonical Schema Inventory | 100% | 0.0h |
