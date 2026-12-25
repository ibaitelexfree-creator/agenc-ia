# MISSION 08.1 — TAILNET ACCESS CONTROL

**Date:** 2026-12-23

## 1. Least-Privilege Tailscale ACL / Grants
- **Tags:** `tag:ci` (owned by `autogroup:admin`, assigned to ephemeral GHA runners) and `tag:vps-develop` (assigned to the VPS).
- **Allowed:** `src: ["tag:ci"]` → `dst: ["tag:vps-develop:22"]` (**TCP port 22 only**).
- **Denied:** Production, PostgreSQL (`5432`), Redis (`6379`), N8n (`5678`), Supabase, and all other Tailnet devices/ports.
- **Public SSH:** Keep existing public TCP/22 unchanged during initial rollout so emergency/admin access and rollback remain intact.
