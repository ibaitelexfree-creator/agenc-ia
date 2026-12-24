# PHASE 28A — CORE SCHEMA INITIALIZATION

**Mission:** Phase 28 — Core Schema Initialization, Security Remediation & Mission 08 Runtime Testing  
**Status:** **PASS (EXECUTED & VERIFIED ON `getxo-sec-test`)**

---

## 1. Executed Core Migrations & Checksums

| File | SHA-256 | Result |
|---|---|---|
| `supabase/schema.sql` | `5F6C3EEAE7ADD02D3A563AD66C2159A90407C8C1E5A4D503BE19CEF5A631696E` | **PASS** |
| `20240101000022_legal_consents.sql` | `02AFEFD4DBCF0AD3A9346C5705B476E0BFEDEF1BD12BC59891F87B7E86189D61` | **PASS** |
| `20240101000037_robust_stripe_system.sql` | `A7F220C6B1C6C8961973AB526D3957688CE7DB428AC791A7D3EBEC489791539C` | **PASS** |
| `20240101000050_premium_stripe_audit.sql` | `79D487E8E773A668412AF4C5BB76BB7053A321A3000067CCBBAB197BAF0C5940` | **PASS** |
| `20240101000047_create_boats.sql` | (dependency for `sesiones`) | **PASS** |
| `20240101000049_create_sessions.sql` | (dependency for `session_edits`) | **PASS** |
| `20240101000053_create_session_edits.sql` | `ABC7CD8BD3189D2A7E5E4FC9061C90902B5736740F2E0F03407EAD2C4AC3BCCD` | **PASS** |

All 15 `public` tables created with `rowsecurity = true`.
