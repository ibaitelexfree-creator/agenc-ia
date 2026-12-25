# CRON SECRET DEPENDENCY AUDIT — GETXO BELA ESKOLA

**Date:** 2026-12-24 | **Status:** **PARTIAL**

## 1. Identified Consumers
- **Application Cron Routes**: `src/app/api/cron/*`, `src/app/api/admin/marketing/process`, `src/app/api/email/send` (per `MISSION_10_MASTER_HANDOVER.md`).
- **Environment Templates**: `.env.example` (`CRON_SECRET` key present).
- **n8n / VPS Cron**: `n8n` workflows and VPS crontab consumers remain **NOT VERIFIED** in live VPS (read-only local audit cannot inspect live VPS `n8n` credentials).

## 2. Rotation Impact
- Rotating `CRON_SECRET` requires updating `/root/getxo-develop.env` and any `n8n`/cron callers in lockstep.
