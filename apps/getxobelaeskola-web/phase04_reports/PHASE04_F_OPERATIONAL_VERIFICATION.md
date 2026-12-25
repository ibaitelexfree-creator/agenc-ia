# PHASE 04 — WORKSTREAM F: OPERATIONAL VERIFICATION

## Current State
- **Cron:** `*/5 * * * * cd /opt/getxo-sailing && /usr/bin/node scripts/sync-environmental-data.js >> /opt/getxo-sailing/logs/sync.log 2>&1` (Active).
- **Node.js:** `v20.20.0` (`/usr/bin/node`).
- **Script:** `/opt/getxo-sailing/scripts/sync-environmental-data.js` exists (`-rwxrwxrwx ubuntu:ubuntu`, 9,622 bytes).
- **Log:** `/opt/getxo-sailing/logs/sync.log` exists (`-rw-r--r-- root:root`, 439,484 bytes, last modified `Dec 20 11:15`).
- **Disk Space:** 37 GB free on `/` (63% used).
