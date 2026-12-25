import hashlib
import os
import re
import subprocess
import sys
import time

CONTAINER = f"getxo-rls-sec-{os.getpid()}"
IMAGE = "postgres:17-alpine"
DB = "rls_sections_db"
MIGRATION = r"c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web\supabase\migrations\20261224000000_urgent_production_security_remediation.sql"

setup_sql = r"""
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
CREATE SCHEMA IF NOT EXISTS auth;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
CREATE TABLE public.profiles (id uuid PRIMARY KEY, rol text NOT NULL);
GRANT SELECT ON public.profiles TO authenticated;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_read" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE TABLE public.experiencias (id uuid PRIMARY KEY, activo boolean NOT NULL, visible boolean NOT NULL, titulo text NOT NULL);
CREATE TABLE public.indexing_log (id serial PRIMARY KEY, msg text NOT NULL);
CREATE TABLE public.intentos_evaluacion (id uuid PRIMARY KEY, alumno_id uuid NOT NULL, estado text NOT NULL);
GRANT ALL ON public.experiencias TO PUBLIC, anon, authenticated;
GRANT ALL ON public.indexing_log TO PUBLIC, anon, authenticated;
GRANT ALL ON public.intentos_evaluacion TO PUBLIC, anon, authenticated;
INSERT INTO public.profiles VALUES
  ('11111111-1111-1111-1111-111111111111', 'student'),
  ('22222222-2222-2222-2222-222222222222', 'student'),
  ('33333333-3333-3333-3333-333333333333', 'admin'),
  ('44444444-4444-4444-4444-444444444444', 'instructor'),
  ('55555555-5555-5555-5555-555555555555', 'user');
INSERT INTO public.experiencias VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', true, true, 'Public Active'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', false, true, 'Inactive'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', true, false, 'Hidden');
INSERT INTO public.intentos_evaluacion VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '11111111-1111-1111-1111-111111111111', 'started'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '22222222-2222-2222-2222-222222222222', 'started');
"""

def run_psql(sql, verbose=False):
    prefix = "\\set VERBOSITY verbose\n" if verbose else ""
    return subprocess.run(
        ["docker", "exec", "-i", CONTAINER, "psql", "-U", "postgres", "-d", DB, "-v", "ON_ERROR_STOP=1"],
        input=prefix + sql, text=True, capture_output=True
    )

def classify_error(stderr):
    m = re.search(r"ERROR:\s+([0-9A-Z]{5}):\s+(.*)", stderr)
    if m:
        sqlstate, msg = m.group(1), m.group(2)
        if sqlstate == "42501":
            if "row-level security policy" in msg:
                return sqlstate, "RLS", msg
            return sqlstate, "ACL", msg
        if sqlstate == "42601":
            return sqlstate, "SYNTAX", msg
        return sqlstate, "OTHER_PG_ERROR", msg
    if "could not connect" in stderr.lower() or "connection refused" in stderr.lower():
        return None, "CONNECTION", stderr.strip()
    return None, "UNKNOWN", stderr.strip()

def main():
    with open(MIGRATION, "rb") as f:
        raw = f.read()
    print("MIGRATION_SHA256:", hashlib.sha256(raw).hexdigest())
    sec1_3_sql = raw.decode("utf-8").split("-- 4. SEC-04:")[0]

    created = False
    try:
        subprocess.run(
            ["docker", "run", "-d", "--name", CONTAINER, "-e", "POSTGRES_PASSWORD=rls_sec_pw",
             "-e", f"POSTGRES_DB={DB}", IMAGE],
            check=True, capture_output=True
        )
        created = True
        ready = False
        for _ in range(15):
            if subprocess.run(["docker", "exec", CONTAINER, "pg_isready", "-U", "postgres", "-d", DB], capture_output=True).returncode == 0:
                ready = True
                break
            time.sleep(1)
        if not ready:
            print("ERROR: pg_isready timed out")
            sys.exit(1)

        assert run_psql(setup_sql).returncode == 0
        r_apply = run_psql("BEGIN;\n" + sec1_3_sql + "\nCOMMIT;\n")
        print("RLS_SECTION_TEST_ONLY_APPLY_EXIT:", r_apply.returncode)
        if r_apply.returncode != 0:
            print(r_apply.stderr)
            sys.exit(r_apply.returncode)

        # Inspect policies and grants
        audit_sql = r"""
        SELECT tablename, policyname, cmd, roles, qual, with_check
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN ('experiencias', 'indexing_log', 'intentos_evaluacion')
        ORDER BY tablename, policyname;

        SELECT table_name, grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS privileges
        FROM information_schema.role_table_grants
        WHERE table_schema = 'public'
          AND table_name IN ('experiencias', 'indexing_log', 'intentos_evaluacion')
          AND grantee IN ('PUBLIC', 'anon', 'authenticated', 'service_role')
        GROUP BY table_name, grantee
        ORDER BY table_name, grantee;
        """
        r_audit = run_psql(audit_sql)
        print("=== POLICIES_AND_GRANTS_AUDIT ===")
        print(r_audit.stdout.strip())

        # Positive assertions (SEC-01, SEC-02, SEC-03)
        pos_sql = r"""
        BEGIN;
        DO $$
        DECLARE
          v_count int;
          v_seq text;
          v_new_id int;
          v_estado text;
        BEGIN
          -- SEC-01: anon reads only activo=true AND visible=true (1 row)
          SET LOCAL ROLE anon;
          SELECT count(*) INTO v_count FROM public.experiencias;
          IF v_count <> 1 THEN RAISE EXCEPTION 'SEC-01 FAIL: anon expected 1 row, got %', v_count; END IF;
          RESET ROLE;

          -- SEC-01: student reads only activo=true AND visible=true (1 row)
          SET LOCAL ROLE authenticated;
          PERFORM set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
          SELECT count(*) INTO v_count FROM public.experiencias;
          IF v_count <> 1 THEN RAISE EXCEPTION 'SEC-01 FAIL: student expected 1 row, got %', v_count; END IF;
          -- student UPDATE/DELETE affects 0 rows
          UPDATE public.experiencias SET titulo = 'hacked';
          GET DIAGNOSTICS v_count = ROW_COUNT;
          IF v_count <> 0 THEN RAISE EXCEPTION 'SEC-01 FAIL: student updated % rows', v_count; END IF;
          DELETE FROM public.experiencias;
          GET DIAGNOSTICS v_count = ROW_COUNT;
          IF v_count <> 0 THEN RAISE EXCEPTION 'SEC-01 FAIL: student deleted % rows', v_count; END IF;
          RESET ROLE;

          -- SEC-01: admin & instructor can INSERT/UPDATE/DELETE
          SET LOCAL ROLE authenticated;
          PERFORM set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);
          INSERT INTO public.experiencias VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', true, true, 'Admin Created');
          SELECT count(*) INTO v_count FROM public.experiencias;
          IF v_count <> 4 THEN RAISE EXCEPTION 'SEC-01 FAIL: admin expected 4 rows, got %', v_count; END IF;
          PERFORM set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', true);
          UPDATE public.experiencias SET titulo = 'Instructor Updated' WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4';
          GET DIAGNOSTICS v_count = ROW_COUNT;
          IF v_count <> 1 THEN RAISE EXCEPTION 'SEC-01 FAIL: instructor update expected 1 row, got %', v_count; END IF;
          DELETE FROM public.experiencias WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4';
          GET DIAGNOSTICS v_count = ROW_COUNT;
          IF v_count <> 1 THEN RAISE EXCEPTION 'SEC-01 FAIL: instructor delete expected 1 row, got %', v_count; END IF;
          RESET ROLE;

          -- SEC-02: sequence privileges & service_role serial insert
          v_seq := pg_catalog.pg_get_serial_sequence('public.indexing_log', 'id');
          IF NOT has_sequence_privilege('service_role', v_seq, 'USAGE') THEN
            RAISE EXCEPTION 'SEC-02 FAIL: service_role missing USAGE on sequence';
          END IF;
          IF has_sequence_privilege('service_role', v_seq, 'UPDATE') THEN
            RAISE EXCEPTION 'SEC-02 FAIL: service_role has excessive UPDATE on sequence';
          END IF;
          IF has_sequence_privilege('anon', v_seq, 'USAGE') OR has_sequence_privilege('authenticated', v_seq, 'USAGE') THEN
            RAISE EXCEPTION 'SEC-02 FAIL: anon/authenticated has USAGE on sequence';
          END IF;

          SET LOCAL ROLE service_role;
          INSERT INTO public.indexing_log (msg) VALUES ('ok_svc_insert') RETURNING id INTO v_new_id;
          IF v_new_id IS NULL OR v_new_id < 1 THEN
            RAISE EXCEPTION 'SEC-02 FAIL: serial id not generated';
          END IF;
          SELECT count(*) INTO v_count FROM public.indexing_log;
          IF v_count <> 1 THEN RAISE EXCEPTION 'SEC-02 FAIL: service_role expected 1 row, got %', v_count; END IF;
          RESET ROLE;

          -- SEC-03: Student A & B, ordinary user, admin & instructor
          SET LOCAL ROLE authenticated;
          PERFORM set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
          SELECT count(*) INTO v_count FROM public.intentos_evaluacion;
          IF v_count <> 1 THEN RAISE EXCEPTION 'SEC-03 FAIL: student A expected 1 row, got %', v_count; END IF;
          INSERT INTO public.intentos_evaluacion VALUES ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '11111111-1111-1111-1111-111111111111', 'started');
          UPDATE public.intentos_evaluacion SET estado = 'submitted' WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3';
          GET DIAGNOSTICS v_count = ROW_COUNT;
          IF v_count <> 1 THEN RAISE EXCEPTION 'SEC-03 FAIL: student A own update expected 1 row, got %', v_count; END IF;
          -- Student A cannot update Student B row (0 rows affected)
          UPDATE public.intentos_evaluacion SET estado = 'hacked' WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2';
          GET DIAGNOSTICS v_count = ROW_COUNT;
          IF v_count <> 0 THEN RAISE EXCEPTION 'SEC-03 FAIL: student A updated student B row (%)', v_count; END IF;
          RESET ROLE;

          -- Verify Student B row is untouched
          SELECT estado INTO v_estado FROM public.intentos_evaluacion WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2';
          IF v_estado <> 'started' THEN RAISE EXCEPTION 'SEC-03 FAIL: student B estado changed to %', v_estado; END IF;

          -- Ordinary user (non-staff) cannot see Student A or B rows
          SET LOCAL ROLE authenticated;
          PERFORM set_config('request.jwt.claim.sub', '55555555-5555-5555-5555-555555555555', true);
          SELECT count(*) INTO v_count FROM public.intentos_evaluacion;
          IF v_count <> 0 THEN RAISE EXCEPTION 'SEC-03 FAIL: ordinary user saw % rows', v_count; END IF;
          RESET ROLE;

          -- Admin & instructor can SELECT all rows
          SET LOCAL ROLE authenticated;
          PERFORM set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);
          SELECT count(*) INTO v_count FROM public.intentos_evaluacion;
          IF v_count <> 3 THEN RAISE EXCEPTION 'SEC-03 FAIL: admin expected 3 rows, got %', v_count; END IF;
          PERFORM set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', true);
          SELECT count(*) INTO v_count FROM public.intentos_evaluacion;
          IF v_count <> 3 THEN RAISE EXCEPTION 'SEC-03 FAIL: instructor expected 3 rows, got %', v_count; END IF;
          -- Staff cannot UPDATE student rows
          UPDATE public.intentos_evaluacion SET estado = 'staff_edit' WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1';
          GET DIAGNOSTICS v_count = ROW_COUNT;
          IF v_count <> 0 THEN RAISE EXCEPTION 'SEC-03 FAIL: instructor updated student row (%)', v_count; END IF;
          RESET ROLE;
        END $$;
        ROLLBACK;
        """
        r_pos = run_psql(pos_sql, verbose=True)
        print("POSITIVE_RLS_EXIT:", r_pos.returncode)
        if r_pos.returncode != 0:
            print(r_pos.stderr)
            sys.exit(r_pos.returncode)

        # SEC-02 fail-closed test for missing sequence (isolated table, rolled back)
        fail_closed_seq_sql = r"""
        BEGIN;
        CREATE TABLE public.indexing_log_noseq (id integer PRIMARY KEY, msg text NOT NULL);
        DO $$
        DECLARE v_seq_reg regclass;
        BEGIN
          v_seq_reg := pg_catalog.pg_get_serial_sequence('public.indexing_log_noseq', 'id')::regclass;
          IF v_seq_reg IS NULL THEN
            RAISE EXCEPTION 'Fail-closed: expected serial/identity sequence for public.indexing_log_noseq(id) not found.';
          END IF;
        END $$;
        ROLLBACK;
        """
        r_fc = run_psql(fail_closed_seq_sql, verbose=True)
        print("SEC02_FAIL_CLOSED_NOSEQ_EXIT:", r_fc.returncode)
        if r_fc.returncode == 0 or "Fail-closed:" not in r_fc.stderr:
            print("ERROR: SEC-02 fail-closed test did not fail as expected")
            sys.exit(1)

        # Negative assertions (must fail with expected SQLSTATE 42501 and expected control)
        neg_cases = [
            ("ANON_INSERT_EXP", "42501", "ACL", "SET ROLE anon; INSERT INTO public.experiencias VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', true, true, 'x');"),
            ("ANON_UPDATE_EXP", "42501", "ACL", "SET ROLE anon; UPDATE public.experiencias SET titulo = 'x';"),
            ("ANON_DELETE_EXP", "42501", "ACL", "SET ROLE anon; DELETE FROM public.experiencias;"),
            ("STUDENT_INSERT_EXP", "42501", "RLS", "SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); INSERT INTO public.experiencias VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', true, true, 'x');"),
            ("ANON_SELECT_IDX", "42501", "ACL", "SET ROLE anon; SELECT * FROM public.indexing_log;"),
            ("ANON_INSERT_IDX", "42501", "ACL", "SET ROLE anon; INSERT INTO public.indexing_log (msg) VALUES ('x');"),
            ("AUTH_SELECT_IDX", "42501", "ACL", "SET ROLE authenticated; SELECT * FROM public.indexing_log;"),
            ("AUTH_INSERT_IDX", "42501", "ACL", "SET ROLE authenticated; INSERT INTO public.indexing_log (msg) VALUES ('x');"),
            ("USER_A_INSERT_USER_B", "42501", "RLS", "SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); INSERT INTO public.intentos_evaluacion VALUES ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb9', '22222222-2222-2222-2222-222222222222', 'x');"),
            ("USER_A_CHANGE_ALUMNO_ID", "42501", "RLS", "SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); UPDATE public.intentos_evaluacion SET alumno_id = '22222222-2222-2222-2222-222222222222' WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1';"),
            ("AUTH_DELETE_INTENTOS", "42501", "ACL", "SET ROLE authenticated; DELETE FROM public.intentos_evaluacion;"),
            ("INSTRUCTOR_DELETE_INTENTOS", "42501", "ACL", "SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false); DELETE FROM public.intentos_evaluacion;"),
        ]
        for name, exp_state, exp_ctrl, sql in neg_cases:
            rn = run_psql(sql, verbose=True)
            sqlstate, ctrl, msg = classify_error(rn.stderr)
            if rn.returncode == 0:
                print(f"NEG_{name}: FAIL (unexpectedly succeeded)")
                sys.exit(1)
            if sqlstate != exp_state or ctrl != exp_ctrl:
                print(f"NEG_{name}: INCONCLUSIVE (exit={rn.returncode}, got={sqlstate}/{ctrl}, expected={exp_state}/{exp_ctrl}) -> {msg}")
                sys.exit(1)
            print(f"NEG_{name}: PASS (exit={rn.returncode}, sqlstate={sqlstate}, control={ctrl})")
    finally:
        if created:
            subprocess.run(["docker", "rm", "-f", CONTAINER], capture_output=True)

if __name__ == "__main__":
    main()
