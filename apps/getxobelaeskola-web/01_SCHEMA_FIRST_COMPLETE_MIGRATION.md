# 01 — SCHEMA-FIRST COMPLETE MIGRATION

**Phase:** 33M-14 (Schema-First SQL Validation & Privilege Closure — STRICT READ-ONLY)

## 1. Four-Column Dependency Matrix (`CATALOG VERIFIED`)
| Column | Exists | Proposed Type | Default | NULL Behavior | Decision |
|---|---|---|---|---|---|
| `modules_completed` | NO | `integer` | `0` | `NOT NULL` | **PROPOSED** |
| `leaderboard_visibility` | NO | `text` | `'private'` | `NOT NULL CHECK (IN ('public','anonymous','private'))` | **PROPOSED** |
| `current_streak` | NO | `integer` | `0` | `NOT NULL` | **PROPOSED** |
| `tenant_id` | NO | `uuid` | `NULL` | `NULL` (FK if `tenants` exists) | **PROPOSED** |

## 2. Complete Proposed Migration SQL (`PROPOSED ONLY — NOT EXECUTED`)
```sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid;
```
Followed by `recalculate_modules_completed(uuid[])`, 3 event triggers, `get_leaderboard(int)`, and batched backfill (500–1000 rows/tx).
