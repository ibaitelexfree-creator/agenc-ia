-- Phase 33M-27: Multitenancy Closure & Leaderboard Tenant Scoping
-- Canonical tenant model aligned with 20260222000000_multi_tenancy.sql

BEGIN;

-- 1. Ensure public.tenants exists and has RLS enabled
CREATE TABLE IF NOT EXISTS public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

INSERT INTO public.tenants (id, name, slug)
VALUES ('e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8', 'Getxo Bela Eskola', 'getxobelaeskola')
ON CONFLICT (slug) DO NOTHING;

-- 2. Ensure profiles.tenant_id has FK to public.tenants(id)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'profiles_tenant_id_fkey'
          AND conrelid = 'public.profiles'::regclass
    ) THEN
        ALTER TABLE public.profiles
            ADD CONSTRAINT profiles_tenant_id_fkey
            FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);
    END IF;
END $$;

-- 3. Trusted tenant resolution helper (SECURITY DEFINER, fixed search_path)
CREATE OR REPLACE FUNCTION public.get_current_user_tenant_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
    tid UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;
    SELECT tenant_id INTO tid FROM public.profiles WHERE id = auth.uid();
    RETURN tid;
END;
$$;

REVOKE ALL ON FUNCTION public.get_current_user_tenant_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_current_user_tenant_id() TO authenticated;

-- 4. Tenants RLS policy
DROP POLICY IF EXISTS "Users can view their own tenant" ON public.tenants;
CREATE POLICY "Users can view their own tenant" ON public.tenants
    FOR SELECT
    TO authenticated
    USING (id = public.get_current_user_tenant_id());

-- 5. Add tenant_id, FK, index, and RLS to core tenant-scoped tables if missing
DO $$
DECLARE
    t text;
    tables text[] := ARRAY[
        'instructores', 'categorias', 'cursos', 'ediciones_curso', 'inscripciones',
        'mensajes_contacto', 'progreso_alumno', 'sesiones', 'sesion_asistentes',
        'embarcaciones', 'habilidades_alumno', 'logros_alumno', 'horas_navegacion',
        'certificados', 'legal_consents', 'session_edits'
    ];
BEGIN
    FOREACH t IN ARRAY tables LOOP
        IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = t) THEN
            EXECUTE format(
                'ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) DEFAULT %L NOT NULL',
                t, 'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'
            );
            EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_tenant_id ON public.%I(tenant_id)', t, t);
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
        END IF;
    END LOOP;
END $$;

-- 6. Tenant-scoped RLS policies on profiles (fail-closed, WITH CHECK prevents tenant_id tampering)
DROP POLICY IF EXISTS "Perfiles propios" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "View own profile" ON public.profiles;
DROP POLICY IF EXISTS "View tenant profiles" ON public.profiles;
DROP POLICY IF EXISTS "Actualizar perfil propio" ON public.profiles;
DROP POLICY IF EXISTS "Update own profile" ON public.profiles;

CREATE POLICY "View own profile" ON public.profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id AND tenant_id = public.get_current_user_tenant_id());

CREATE POLICY "Update own profile" ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id AND tenant_id = public.get_current_user_tenant_id())
    WITH CHECK (auth.uid() = id AND tenant_id = public.get_current_user_tenant_id());

-- 7. Tenant-scoped RLS policies on key student/academy tables
DROP POLICY IF EXISTS "Inscripciones propias" ON public.inscripciones;
CREATE POLICY "Inscripciones propias" ON public.inscripciones
    FOR SELECT
    TO authenticated
    USING (perfil_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id());

DROP POLICY IF EXISTS "Ver progreso propio" ON public.progreso_alumno;
CREATE POLICY "Ver progreso propio" ON public.progreso_alumno
    FOR SELECT
    TO authenticated
    USING (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id());

DROP POLICY IF EXISTS "Actualizar progreso propio" ON public.progreso_alumno;
CREATE POLICY "Actualizar progreso propio" ON public.progreso_alumno
    FOR UPDATE
    TO authenticated
    USING (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id())
    WITH CHECK (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id());

DROP POLICY IF EXISTS "Ver horas propias" ON public.horas_navegacion;
CREATE POLICY "Ver horas propias" ON public.horas_navegacion
    FOR SELECT
    TO authenticated
    USING (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id());

DROP POLICY IF EXISTS "Insertar horas propias" ON public.horas_navegacion;
CREATE POLICY "Insertar horas propias" ON public.horas_navegacion
    FOR INSERT
    TO authenticated
    WITH CHECK (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id());

-- 8. Update get_leaderboard(integer) to enforce tenant isolation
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
  WHERE p.tenant_id = public.get_current_user_tenant_id()
    AND p.leaderboard_visibility IN ('public', 'anonymous')
  ORDER BY COALESCE(p.total_xp, 0) DESC, p.created_at ASC
  LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100);
$function$;

REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;

COMMIT;
