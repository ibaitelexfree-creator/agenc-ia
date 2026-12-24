# PRODUCTION RLS-DISABLED TABLES SECURITY REVIEW

**Target Project:** `xbledhifomblirxurtyv`  
**Date:** 2026-12-24  

## Exposure Matrix (VERIFIED via Q1, Q2, Q3, Q7)

| Table | RLS | FORCE RLS | `anon` SELECT/WRITE | `authenticated` SELECT/WRITE | Policies | Exposure Assessment |
|---|---|---|---|---|---|---|
| `public.experiencias` | `False` | `False` | `SELECT/INS/UPD/DEL = True` | `SELECT/INS/UPD/DEL = True` | `0` | **CONFIRMED** (Full `anon` + `authenticated` read/write) |
| `public.indexing_log` | `False` | `False` | `SELECT/INS/UPD/DEL = True` | `SELECT/INS/UPD/DEL = True` | `0` | **CONFIRMED** (Full `anon` + `authenticated` read/write) |
| `public.intentos_evaluacion` | `False` | `False` | `SELECT/INS/UPD/DEL = True` | `SELECT/INS/UPD/DEL = True` | `0` | **CONFIRMED** (Full `anon` + `authenticated` read/write) |
