# PHASE 04 — WORKSTREAM A: DATABASE DEPENDENCY FORENSICS

## 1. Script Inspection (`/opt/getxo-sailing/scripts/sync-environmental-data.js`)
- **Connection:** Uses `pg.Client({ connectionString: process.env.DATABASE_URL, ssl: isLocal ? false : { rejectUnauthorized: false } })` loaded via `require('dotenv').config()`.
- **Tables written:**
  - `api_cache` (`key`, `data`, `updated_at`) — `INSERT ... ON CONFLICT (key) DO UPDATE` for keys `weather_current`, `euskalmet_alerts`, `aemet_coastal_forecast`, `sea_state`.
  - `weather_history` (`station`, `wind_speed`, `wind_gust`, `wind_direction`, `temperature`, `timestamp`) — `INSERT`.
- **Extensions/Transactions:** No PostGIS or special extensions required. No explicit transactions or retry logic.

## 2. Configuration Inspection
- `/opt/getxo-sailing/.env` contains `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `IOT_API_KEY`, `INTERNAL_API_SECRET`, `EUSKALMET_PRIVATE_KEY`.
- **`DATABASE_URL` is MISSING from `/opt/getxo-sailing/.env` and `/opt/getxo-sailing/.env.local`.**
- Because `process.env.DATABASE_URL` is `undefined`, `pg.Client` defaults to `localhost:5432` (`127.0.0.1:5432` and `::1:5432`), causing `AggregateError [ECONNREFUSED]`.

## 3. PostgreSQL Services on VPS
| Candidate | Exists | Running | Database identified | Suitable |
|---|---|---|---|---|
| Local host PostgreSQL (`127.0.0.1:5432`) | No | No | No | No |
| `n8n-postgres` (`postgres:15`) | Yes | Yes | n8n internal | **NO (Protected)** |
| `postgres_evolution` (`postgres:15-alpine`) | Yes | Yes | Evolution API | **NO (Protected)** |
| Remote Supabase PostgreSQL (`NEXT_PUBLIC_SUPABASE_URL`) | Yes | Yes | Getxo Bela Eskola DB (`api_cache`, `weather_history`) | **YES (Intended DB)** |
