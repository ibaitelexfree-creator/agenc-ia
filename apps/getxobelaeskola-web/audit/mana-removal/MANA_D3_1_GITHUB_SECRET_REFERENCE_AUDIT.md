# MANA D3.1 — GITHUB SECRET REFERENCE AUDIT

**Repository:** `C:\Users\User\Desktop\agenc-ia` (`develop` @ `814bdd41232830c5a4e7b12b59f15593224b3679`)  
**Date:** 2026-12-24

---

## 1. Verified Workflow References

- `.github/workflows/android-build.yml:56` → `NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}` (**Reference exists; secret value not readable**)
- `.github/workflows/dispatch-receiver.yml:93,133` → `NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}` (**Reference exists; secret value not readable**)
- `.github/workflows/deploy-develop.yml:178,180,236,238,242` → Reads `NEXT_PUBLIC_SUPABASE_ANON_KEY` & `SUPABASE_SERVICE_ROLE_KEY` from `../.env.develop` (DEVELOP `wdxdxwwnvaekpttvchpy`).
- `.github/workflows/deploy-getxobelaeskola.yml` → No direct `SUPABASE_SERVICE_ROLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` reference found.
