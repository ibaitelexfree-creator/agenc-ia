import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const RLS_MIGRATION_PATH = path.resolve(
  __dirname,
  '../../../supabase/migrations/20261224000001_urgent_rls_tables_remediation.sql'
);

const FN_MIGRATION_PATH = path.resolve(
  __dirname,
  '../../../supabase/migrations/20261224000002_urgent_security_definer_hardening.sql'
);

/**
 * Static SQL assertions for the separated urgent security remediation migrations:
 * - Phase A: 20261224000001_urgent_rls_tables_remediation.sql
 * - Phase B: 20261224000002_urgent_security_definer_hardening.sql
 *
 * Note: These are static source assertions, NOT live PostgreSQL RLS integration tests.
 */
describe('Urgent Production Security Remediation Migrations (Static SQL Assertions)', () => {
  const rlsSql = fs.readFileSync(RLS_MIGRATION_PATH, 'utf8');
  const fnSql = fs.readFileSync(FN_MIGRATION_PATH, 'utf8');

  describe('Transactional separation & general hygiene', () => {
    it('does not include explicit BEGIN/COMMIT in either migration', () => {
      for (const sql of [rlsSql, fnSql]) {
        expect(sql).not.toMatch(/^\s*BEGIN\s*;/im);
        expect(sql).not.toMatch(/^\s*COMMIT\s*;/im);
      }
    });

    it('keeps table RLS migration completely separate from SECURITY DEFINER function hardening', () => {
      expect(rlsSql).not.toMatch(/ALTER FUNCTION/i);
      expect(rlsSql).not.toMatch(/pg_catalog\.pg_proc/i);
      expect(rlsSql).not.toMatch(/\('es_staff'/);
      expect(rlsSql).not.toMatch(/RAISE EXCEPTION.*es_staff/i);
    });

    it('never uses GRANT ALL as a shortcut in either migration', () => {
      expect(rlsSql).not.toMatch(/\bGRANT\s+ALL\b/i);
      expect(fnSql).not.toMatch(/\bGRANT\s+ALL\b/i);
    });
  });

  describe('Phase A: Table RLS (20261224000001_urgent_rls_tables_remediation.sql)', () => {
    it('enables RLS on public.experiencias, public.indexing_log, and public.intentos_evaluacion', () => {
      expect(rlsSql).toMatch(/ALTER TABLE public\.experiencias ENABLE ROW LEVEL SECURITY;/);
      expect(rlsSql).toMatch(/ALTER TABLE public\.indexing_log ENABLE ROW LEVEL SECURITY;/);
      expect(rlsSql).toMatch(/ALTER TABLE public\.intentos_evaluacion ENABLE ROW LEVEL SECURITY;/);
    });

    it('revokes PUBLIC, anon, and authenticated on all 3 tables before least-privilege grants', () => {
      expect(rlsSql).toMatch(/REVOKE ALL ON public\.experiencias FROM PUBLIC, anon, authenticated;/);
      expect(rlsSql).toMatch(/REVOKE ALL ON public\.indexing_log FROM PUBLIC, anon, authenticated;/);
      expect(rlsSql).toMatch(/REVOKE ALL ON public\.intentos_evaluacion FROM PUBLIC, anon, authenticated;/);
    });

    it('does not grant write access to anon or PUBLIC, and restricts intentos_evaluacion INSERT and UPDATE to least-privilege columns', () => {
      expect(rlsSql).not.toMatch(/GRANT\s+(INSERT|UPDATE|DELETE).*TO\s+.*\b(anon|PUBLIC)\b/i);
      expect(rlsSql).not.toMatch(/GRANT\s+.*\bDELETE\b.*ON\s+public\.intentos_evaluacion/i);
      expect(rlsSql).not.toMatch(/GRANT\s+SELECT,\s*INSERT\b.*ON\s+public\.intentos_evaluacion/i);
      expect(rlsSql).not.toMatch(/GRANT\s+INSERT\s+ON\s+public\.intentos_evaluacion/i);
      expect(rlsSql).toMatch(/GRANT SELECT ON public\.intentos_evaluacion TO authenticated;/);
      expect(rlsSql).toMatch(/GRANT INSERT \(alumno_id, evaluacion_id, tipo, preguntas_json, respuestas_json\) ON public\.intentos_evaluacion TO authenticated;/);
      expect(rlsSql).toMatch(/GRANT UPDATE \(respuestas_json, ultima_actividad\) ON public\.intentos_evaluacion TO authenticated;/);
      expect(rlsSql).toMatch(/WITH CHECK \(auth\.uid\(\) = alumno_id\)/);
    });

    it('does not grant routine SELECT/INSERT to service_role on indexing_log without caller evidence', () => {
      expect(rlsSql).not.toMatch(/GRANT\s+.*\bON\s+public\.indexing_log\s+TO\s+service_role/i);
    });

    it('drops residual permissive policies on public.experiencias before recreating least-privilege policies', () => {
      expect(rlsSql).toMatch(/DROP POLICY IF EXISTS "experiencias_public_read" ON public\.experiencias;/);
      expect(rlsSql).toMatch(/DROP POLICY IF EXISTS "experiencias_admin_all" ON public\.experiencias;/);
      expect(rlsSql).toMatch(/DROP POLICY IF EXISTS "Tenant Read experiencias" ON public\.experiencias;/);
      expect(rlsSql).toMatch(/CREATE POLICY "experiencias_public_read" ON public\.experiencias/);
      expect(rlsSql).toMatch(/CREATE POLICY "experiencias_staff_all" ON public\.experiencias/);
    });
  });

  describe('Phase B: SECURITY DEFINER hardening (20261224000002_urgent_security_definer_hardening.sql)', () => {
    it('documents es_staff as PENDING / BLOCKED without any DDL or RAISE EXCEPTION for es_staff', () => {
      expect(fnSql).toMatch(/es_staff[\s\S]*PENDING\s*\/\s*BLOCKED/i);
      expect(fnSql).not.toMatch(/\('es_staff'/);
      expect(fnSql).not.toMatch(/ALTER FUNCTION\s+public\.es_staff/i);
      expect(fnSql).not.toMatch(/REVOKE\s+EXECUTE\s+ON\s+FUNCTION\s+public\.es_staff/i);
      expect(fnSql).not.toMatch(/GRANT\s+EXECUTE\s+ON\s+FUNCTION\s+public\.es_staff/i);
    });

    it('uses explicitly typed scalar variables instead of assigning fields on an untyped RECORD', () => {
      expect(fnSql).not.toMatch(/INTO\s+fn_rec\./i);
      expect(fnSql).toMatch(/v_oid\s+oid;/);
      expect(fnSql).toMatch(/v_pronargs\s+smallint;/);
      expect(fnSql).toMatch(/v_proargmodes\s+text\[\];/);
      expect(fnSql).toMatch(/v_proallargtypes\s+text\[\];/);
    });

    it('validates proargmodes, proallargtypes, proargnames, proargtypes, pronargs, prorettype, prosecdef, and overloads', () => {
      expect(fnSql).toMatch(/p\.proargtypes::oid\[\]/);
      expect(fnSql).toMatch(/p\.proargmodes/);
      expect(fnSql).toMatch(/p\.proallargtypes/);
      expect(fnSql).toMatch(/p\.proargnames/);
      expect(fnSql).toMatch(/p\.prorettype::regtype::text/);
      expect(fnSql).toMatch(/p\.pronargs/);
      expect(fnSql).toMatch(/p\.prosecdef/);
      expect(fnSql).toMatch(/v_fn_count <> 1/);
      expect(fnSql).toMatch(/SET search_path = pg_catalog, public, pg_temp/);
      expect(fnSql).toMatch(/REVOKE EXECUTE ON FUNCTION public\.%I\(%s\) FROM PUBLIC, anon, authenticated/);
      expect(fnSql).toMatch(/IF expected_manifest\.fn_name = 'add_xp' THEN/);
      expect(fnSql).toMatch(/TO service_role/);
      expect(fnSql).toMatch(/ELSIF expected_manifest\.fn_name IN \(/);
      expect(fnSql).not.toMatch(/TO authenticated, service_role/);
      expect(fnSql).not.toMatch(/GRANT EXECUTE ON FUNCTION.*handle_new_user/);
    });
  });
});
