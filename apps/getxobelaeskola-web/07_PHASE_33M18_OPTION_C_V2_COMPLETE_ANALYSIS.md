# 07 — PHASE 33M-18 OPTION C-v2 COMPLETE ANALYSIS

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $function$
DECLARE v_is_admin BOOLEAN := FALSE;
BEGIN
  IF auth.role() = 'service_role'
     OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL) THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol = 'admin' AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id
    ) INTO v_is_admin;
  END IF;
  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501'; END IF;
    IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN RAISE EXCEPTION 'Unauthorized: cannot modify profile tenant_id' USING ERRCODE = '42501'; END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501'; END IF;
  END IF;
  RETURN NEW;
END;
$function$;
```
- **Runtime Status:** `NOT VERIFIED` (`RT-01`–`RT-10` not executed).
