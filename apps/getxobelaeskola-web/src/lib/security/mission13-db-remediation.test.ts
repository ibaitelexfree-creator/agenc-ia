import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const MIGRATION_PATH = path.resolve(
  __dirname,
  '../../../supabase/migrations/20260402000000_mission13_db_remediation.sql'
);

describe('Mission 13 DB Security Remediation Migration', () => {
  const sql = fs.readFileSync(MIGRATION_PATH, 'utf8');

  it('CRIT-01: creates trigger preventing profiles self-service role/tenant/XP escalation', () => {
    expect(sql).toContain('CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()');
    expect(sql).toContain('CREATE TRIGGER trg_prevent_profile_privilege_escalation');
    expect(sql).toContain('IF NEW.rol IS DISTINCT FROM OLD.rol THEN');
    expect(sql).toContain('IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN');
    expect(sql).toContain('IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN');
  });

  it('CRIT-02: revokes PUBLIC/anon/authenticated on confirm_course_enrollment & confirm_rental_booking with exact signatures', () => {
    expect(sql).toContain(
      'REVOKE ALL ON FUNCTION public.confirm_course_enrollment(UUID, UUID, UUID, DECIMAL, TEXT, JSONB, TEXT) FROM PUBLIC, anon, authenticated;'
    );
    expect(sql).toContain(
      'GRANT EXECUTE ON FUNCTION public.confirm_course_enrollment(UUID, UUID, UUID, DECIMAL, TEXT, JSONB, TEXT) TO service_role;'
    );
    expect(sql).toContain(
      'REVOKE ALL ON FUNCTION public.confirm_rental_booking(UUID, UUID, DATE, TIME, TEXT, DECIMAL, TEXT, TEXT) FROM PUBLIC, anon, authenticated;'
    );
    expect(sql).toContain(
      'GRANT EXECUTE ON FUNCTION public.confirm_rental_booking(UUID, UUID, DATE, TIME, TEXT, DECIMAL, TEXT, TEXT) TO service_role;'
    );
  });

  it('CRIT-03: hardens enroll_student_atomic against anonymous and paid-course bypasses', () => {
    expect(sql).toContain('IF v_requesting_user_id IS NULL AND NOT v_is_service THEN');
    expect(sql).toContain('IF v_precio > 0 AND NOT v_is_service');
    expect(sql).toContain('REVOKE ALL ON FUNCTION public.enroll_student_atomic(UUID, TEXT) FROM PUBLIC, anon;');
  });

  it('CRIT-04: drops permissive client-write RLS policies on academy and booking tables', () => {
    expect(sql).toContain('DROP POLICY IF EXISTS "Emitir certificado propio" ON public.certificados;');
    expect(sql).toContain('DROP POLICY IF EXISTS "Desbloquear logro propio" ON public.logros_alumno;');
    expect(sql).toContain('DROP POLICY IF EXISTS "Desbloquear habilidad propia" ON public.habilidades_alumno;');
    expect(sql).toContain('DROP POLICY IF EXISTS "Crear progreso propio" ON public.progreso_alumno;');
    expect(sql).toContain('DROP POLICY IF EXISTS "Actualizar progreso propio" ON public.progreso_alumno;');
    expect(sql).toContain('DROP POLICY IF EXISTS "reservas_exp_own_insert" ON public.reservas_experiencia;');
  });

  it('HIGH-02 & HIGH-06: drops "View tenant profiles" and restricts staff view to same tenant', () => {
    expect(sql).toContain('DROP POLICY IF EXISTS "View tenant profiles" ON public.profiles;');
    expect(sql).toContain('CREATE POLICY "Staff can view tenant profiles"');
    expect(sql).toContain('AND p.tenant_id = profiles.tenant_id');
  });

  it('HIGH-07: hardens search_path on all SECURITY DEFINER functions in public schema', () => {
    expect(sql).toContain('ALTER FUNCTION %I.%I(%s) SET search_path = public, pg_temp');
    expect(sql).toContain('AND p.prosecdef = true');
  });
});
