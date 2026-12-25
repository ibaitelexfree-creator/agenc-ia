# PHASE 33 — TRIGGER REMEDIATION DESIGN (DESIGN ONLY — NOT EXECUTED)

**Date:** 2026-12-22

## 1. Recommended Option: Option C — Schema-Compatible Protection
Remove the obsolete `tenant_id` references from `prevent_profile_privilege_escalation()` while preserving full protection on `rol`, `xp`, and `total_xp` (and `search_path = public, pg_temp`).

```sql
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol = 'admin'
    ) INTO v_is_admin;
  END IF;

  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501';
    END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
```
*(Design artifact only — NOT executed.)*
