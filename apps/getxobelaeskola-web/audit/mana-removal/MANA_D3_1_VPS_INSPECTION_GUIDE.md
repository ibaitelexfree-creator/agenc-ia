# MANA D3.1 — VPS INSPECTION GUIDE

**Target:** Getxo Bela Eskola Production VPS (`xbledhifomblirxurtyv`)  
**Status:** **UNKNOWN** (No SSH access from local sandbox; `C:\Users\User\.ssh\config` Access denied)  
**Date:** 2026-12-24

---

## 1. Safe Manual Inspection Commands (Run on VPS, Read-Only)

Run these commands on the VPS to check presence and key format (`legacy_jwt` vs `sb_secret`/`sb_publishable`) **without printing any secret values**:

```bash
# 1. Check presence & format in production .env (never print values)
grep -E '^(SUPABASE_SERVICE_ROLE_KEY|NEXT_PUBLIC_SUPABASE_ANON_KEY)=' .env | awk -F= '{
  k=$1; v=$2;
  if (v ~ /^sb_secret_/) fmt="sb_secret";
  else if (v ~ /^sb_publishable_/) fmt="sb_publishable";
  else if (v ~ /^eyJ/) fmt="legacy_jwt";
  else fmt="other_or_empty";
  print k "=" fmt
}'

# 2. Identify running production containers
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
```
