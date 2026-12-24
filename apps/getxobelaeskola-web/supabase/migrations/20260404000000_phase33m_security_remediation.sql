-- Phase 33M Security Remediation:
-- 1. Prerequisite profile columns (leaderboard_visibility, modules_completed, current_streak, tenant_id)
-- 2. SECURITY DEFINER privilege-escalation trigger fix (prevent_profile_privilege_escalation)
-- 3. Least-privilege grants (column-level profiles, revoke stripe_audit_logs, scoped inserts/selects)
-- 4. Deterministic modules_completed counter trigger on progreso_alumno
-- 5. Privacy-preserving get_leaderboard(integer) RPC

BEGIN;

-- 1. Prerequisite profile columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid NOT NULL DEFAULT 'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8';

CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON public.profiles(tenant_id);

-- 2. Privilege-escalation protection (use session_user + auth.uid() IS NULL, never current_user)
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  IF auth.role() = 'service_role'
     OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL) THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND rol = 'admin'
        AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id
    ) INTO v_is_admin;
  END IF;

  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501';
    END IF;
    IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile tenant_id' USING ERRCODE = '42501';
    END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- 3. Least-privilege grants
REVOKE ALL ON public.stripe_audit_logs FROM anon, authenticated;
REVOKE SELECT, UPDATE ON public.profiles FROM authenticated;
GRANT SELECT (id, nombre, apellidos, avatar_url, xp, total_xp, current_streak, modules_completed, leaderboard_visibility, rol, tenant_id) ON public.profiles TO authenticated;
GRANT UPDATE (nombre, apellidos, avatar_url, leaderboard_visibility) ON public.profiles TO authenticated;
GRANT INSERT ON public.legal_consents TO authenticated;
GRANT INSERT ON public.session_edits TO authenticated;
GRANT SELECT ON public.inscripciones TO authenticated;

-- 4. Deterministic modules_completed counter trigger
CREATE OR REPLACE FUNCTION public.recalculate_modules_completed(p_alumno_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_id uuid;
BEGIN
  FOR v_id IN
    SELECT DISTINCT t.id
    FROM unnest(p_alumno_ids) AS t(id)
    WHERE t.id IS NOT NULL
    ORDER BY t.id
  LOOP
    PERFORM 1 FROM public.profiles WHERE id = v_id FOR UPDATE;
    UPDATE public.profiles p
    SET modules_completed = (
      SELECT COUNT(*)::integer
      FROM public.progreso_alumno pa
      WHERE pa.alumno_id = v_id
        AND pa.tipo_entidad = 'modulo'
        AND pa.estado = 'completado'
    )
    WHERE p.id = v_id;
  END LOOP;
END;
$function$;

CREATE OR REPLACE FUNCTION public.trg_recalculate_modules_completed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.tipo_entidad = 'modulo' AND NEW.estado = 'completado' THEN
      PERFORM public.recalculate_modules_completed(ARRAY[NEW.alumno_id]);
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.tipo_entidad = 'modulo' AND OLD.estado = 'completado' THEN
      PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id]);
    END IF;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    IF (OLD.tipo_entidad = 'modulo' AND OLD.estado = 'completado')
       OR (NEW.tipo_entidad = 'modulo' AND NEW.estado = 'completado')
       OR (OLD.alumno_id IS DISTINCT FROM NEW.alumno_id) THEN
      PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id, NEW.alumno_id]);
    END IF;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$function$;

DROP TRIGGER IF EXISTS trigger_update_modules_completed ON public.progreso_alumno;
CREATE TRIGGER trigger_update_modules_completed
AFTER INSERT OR UPDATE OR DELETE ON public.progreso_alumno
FOR EACH ROW EXECUTE FUNCTION public.trg_recalculate_modules_completed();

-- 5. Privacy-preserving leaderboard RPC
CREATE OR REPLACE FUNCTION public.get_leaderboard(limit_count integer DEFAULT 50)
RETURNS TABLE (
  id uuid,
  nombre text,
  apellidos text,
  avatar_url text,
  total_xp integer,
  current_streak integer,
  modules_completed integer,
  public_profile boolean,
  leaderboard_visibility text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT
    CASE
      WHEN p.leaderboard_visibility = 'public' OR p.id = auth.uid() THEN p.id
      ELSE NULL::uuid
    END AS id,
    CASE
      WHEN p.leaderboard_visibility = 'public' OR p.id = auth.uid() THEN p.nombre
      ELSE 'Navegante Anónimo'::text
    END AS nombre,
    CASE
      WHEN p.leaderboard_visibility = 'public' OR p.id = auth.uid() THEN p.apellidos
      ELSE ''::text
    END AS apellidos,
    CASE
      WHEN p.leaderboard_visibility = 'public' OR p.id = auth.uid() THEN p.avatar_url
      ELSE NULL::text
    END AS avatar_url,
    COALESCE(p.total_xp, 0) AS total_xp,
    COALESCE(p.current_streak, 0) AS current_streak,
    COALESCE(p.modules_completed, 0) AS modules_completed,
    (p.leaderboard_visibility = 'public') AS public_profile,
    p.leaderboard_visibility
  FROM public.profiles p
  WHERE p.leaderboard_visibility IN ('public', 'anonymous')
  ORDER BY COALESCE(p.total_xp, 0) DESC, p.created_at ASC
  LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100);
$function$;

REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;

COMMIT;
