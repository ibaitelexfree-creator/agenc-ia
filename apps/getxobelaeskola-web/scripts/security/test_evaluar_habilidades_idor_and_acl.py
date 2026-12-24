import pathlib
import subprocess
import sys
import time
import uuid

ROOT = pathlib.Path(__file__).resolve().parents[2]
FIX_SQL = ROOT / "supabase" / "migrations" / "20261224000003_fix_evaluar_habilidades_idor.sql"

FIXTURE_SQL = """
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

CREATE SCHEMA IF NOT EXISTS auth;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT NULLIF(pg_catalog.current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  rol text NOT NULL,
  tenant_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'
);
GRANT SELECT ON public.profiles TO authenticated;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_read" ON public.profiles FOR SELECT TO authenticated USING (true);

CREATE OR REPLACE FUNCTION public.get_current_user_tenant_id() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT '00000000-0000-0000-0000-000000000001'::uuid;
$$;

CREATE TABLE public.habilidades (
  id uuid PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  nombre_es text NOT NULL,
  orden_visual integer NOT NULL
);
CREATE TABLE public.habilidades_alumno (
  alumno_id uuid NOT NULL,
  habilidad_id uuid NOT NULL,
  PRIMARY KEY (alumno_id, habilidad_id)
);
CREATE TABLE public.niveles_formacion (
  id uuid PRIMARY KEY,
  orden integer NOT NULL
);
CREATE TABLE public.cursos (
  id uuid PRIMARY KEY,
  nivel_id uuid NOT NULL,
  slug text NOT NULL
);
CREATE TABLE public.modulos (
  id uuid PRIMARY KEY,
  curso_id uuid NOT NULL,
  orden integer NOT NULL,
  nombre_es text NOT NULL
);
CREATE TABLE public.unidades_didacticas (
  id uuid PRIMARY KEY,
  nombre_es text NOT NULL
);
CREATE TABLE public.evaluaciones (
  id uuid PRIMARY KEY,
  entidad_id uuid NOT NULL,
  tipo text NOT NULL
);
CREATE TABLE public.intentos_evaluacion (
  id uuid PRIMARY KEY,
  alumno_id uuid NOT NULL,
  evaluacion_id uuid NOT NULL,
  puntuacion_porcentaje integer NOT NULL
);
CREATE TABLE public.horas_navegacion (
  id uuid PRIMARY KEY,
  alumno_id uuid NOT NULL,
  tipo text NOT NULL,
  duracion_h numeric NOT NULL
);
CREATE TABLE public.progreso_alumno (
  id uuid PRIMARY KEY,
  alumno_id uuid NOT NULL,
  tenant_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
  tipo_entidad text NOT NULL,
  entidad_id uuid NOT NULL,
  estado text NOT NULL,
  nota_final integer DEFAULT 0
);
GRANT SELECT, UPDATE ON public.progreso_alumno TO authenticated;
GRANT ALL ON public.progreso_alumno TO service_role;
ALTER TABLE public.progreso_alumno ENABLE ROW LEVEL SECURITY;

-- Realistic RLS policies from 20260404000001 & 20260402000000
CREATE POLICY "Ver progreso propio" ON public.progreso_alumno
  FOR SELECT TO authenticated
  USING (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id());

CREATE POLICY "Actualizar progreso propio" ON public.progreso_alumno
  FOR UPDATE TO authenticated
  USING (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id())
  WITH CHECK (alumno_id = auth.uid() AND tenant_id = public.get_current_user_tenant_id());

CREATE POLICY "Service role full access to progreso_alumno" ON public.progreso_alumno
  FOR ALL TO service_role USING (true) WITH CHECK (true);

INSERT INTO public.profiles (id, rol) VALUES
  ('11111111-1111-1111-1111-111111111111', 'student'),
  ('22222222-2222-2222-2222-222222222222', 'student'),
  ('33333333-3333-3333-3333-333333333333', 'admin'),
  ('44444444-4444-4444-4444-444444444444', 'instructor');

INSERT INTO public.habilidades VALUES
  ('aaaaaaaa-0000-0000-0000-000000000001', 'marinero-agua-dulce', 'Marinero de Agua Dulce', 1);
INSERT INTO public.niveles_formacion VALUES
  ('bbbbbbbb-0000-0000-0000-000000000001', 1);
INSERT INTO public.cursos VALUES
  ('cccccccc-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000001', 'iniciacion-vela');
INSERT INTO public.modulos VALUES
  ('dddddddd-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 1, 'Modulo 1');

INSERT INTO public.progreso_alumno (id, alumno_id, tipo_entidad, entidad_id, estado, nota_final) VALUES
  ('eeeeeeee-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'modulo', 'dddddddd-0000-0000-0000-000000000001', 'completado', 100),
  ('eeeeeeee-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'modulo', 'dddddddd-0000-0000-0000-000000000001', 'completado', 100);

CREATE OR REPLACE FUNCTION public.trigger_evaluar_habilidades()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.estado = 'completado' AND (OLD.estado IS NULL OR OLD.estado != 'completado') THEN
    PERFORM public.evaluar_habilidades(NEW.alumno_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_evaluar_habilidades_trigger
  AFTER UPDATE ON public.progreso_alumno
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_evaluar_habilidades();

-- Simulated indirect trigger chain that tries to evaluate Student B when Student A updates own row
CREATE TABLE public.dummy_indirect (id int primary key, note text);
GRANT SELECT, UPDATE ON public.dummy_indirect TO authenticated;
INSERT INTO public.dummy_indirect VALUES (1, 'init');

CREATE OR REPLACE FUNCTION public.trigger_indirect_eval_b()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM public.evaluar_habilidades('22222222-2222-2222-2222-222222222222');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER indirect_eval_b_trigger
  AFTER UPDATE ON public.dummy_indirect
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_indirect_eval_b();
"""

GRANTS_SQL = """
REVOKE EXECUTE ON FUNCTION public.evaluar_habilidades(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.evaluar_habilidades(uuid) TO authenticated, service_role;
"""


def run(cmd, input_text=None):
    return subprocess.run(cmd, input=input_text, text=True, capture_output=True, encoding="utf-8")


def psql_exec(cid, sql):
    return run(["docker", "exec", "-i", cid, "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt"], sql)


def count_skills(cid, alumno_id):
    r = psql_exec(cid, f"SELECT count(*) FROM public.habilidades_alumno WHERE alumno_id = '{alumno_id}';")
    assert r.returncode == 0
    return int(r.stdout.strip())


def main():
    cname = f"getxo-idor-acl-{uuid.uuid4().hex[:8]}"
    created = False
    A = "11111111-1111-1111-1111-111111111111"
    B = "22222222-2222-2222-2222-222222222222"
    STAFF = "44444444-4444-4444-4444-444444444444"
    try:
        r_up = run(["docker", "run", "-d", "--rm", "--name", cname, "-e", "POSTGRES_PASSWORD=postgres", "postgres:17-alpine"])
        if r_up.returncode != 0:
            print("DOCKER_RUN_FAILED:", r_up.stderr)
            sys.exit(1)
        created = True
        for _ in range(30):
            if run(["docker", "exec", cname, "pg_isready", "-U", "postgres"]).returncode == 0:
                break
            time.sleep(0.5)

        for label, sql in [("FIXTURE", FIXTURE_SQL), ("MIGRATION", FIX_SQL.read_text(encoding="utf-8")), ("GRANTS", GRANTS_SQL)]:
            r = psql_exec(cname, sql)
            if r.returncode != 0:
                print(f"{label}_FAILED:", r.stderr)
                sys.exit(1)

        # T1: Student A evaluates own UUID directly
        r1 = psql_exec(cname, f"SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '{A}', false); SELECT count(*) FROM public.evaluar_habilidades('{A}');")
        assert r1.returncode == 0 and count_skills(cname, A) == 1
        print("T1_STUDENT_A_SELF: PASS")

        # T2: Student A calls directly with Student B UUID -> 42501
        r2 = psql_exec(cname, f"SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '{A}', false); SELECT * FROM public.evaluar_habilidades('{B}');")
        assert r2.returncode == 3 and "No autorizado" in r2.stderr and count_skills(cname, B) == 0
        print("T2_STUDENT_A_IDOR_B: PASS (42501, 0 rows for B)")

        # T3: Anon direct call -> ACL 42501
        r3 = psql_exec(cname, f"SET ROLE anon; SELECT * FROM public.evaluar_habilidades('{B}');")
        assert r3.returncode == 3 and "permission denied" in r3.stderr and count_skills(cname, B) == 0
        print("T3_ANON_BLOCKED: PASS (ACL 42501, 0 rows for B)")

        # T4: Authenticated without auth.uid() -> 42501
        r4 = psql_exec(cname, f"SET ROLE authenticated; SELECT * FROM public.evaluar_habilidades('{B}');")
        assert r4.returncode == 3 and "No autenticado" in r4.stderr and count_skills(cname, B) == 0
        print("T4_NO_UID_BLOCKED: PASS (42501, 0 rows for B)")

        # T5: Simulated staff (profiles.rol='instructor') evaluates Student B
        r5 = psql_exec(cname, f"SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '{STAFF}', false); SELECT count(*) FROM public.evaluar_habilidades('{B}');")
        assert r5.returncode == 0 and count_skills(cname, B) == 1
        print("T5_STAFF_SIMULATED_EVAL_B: PASS (1 row for B)")

        # Reset B's skills for T6-T12
        psql_exec(cname, f"DELETE FROM public.habilidades_alumno WHERE alumno_id = '{B}';")

        # T6: Student A updates own progreso_alumno row -> trigger fires legitimately
        r6 = psql_exec(cname, f"""
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '{A}', false);
UPDATE public.progreso_alumno SET estado = 'en_progreso' WHERE id = 'eeeeeeee-0000-0000-0000-000000000001';
UPDATE public.progreso_alumno SET estado = 'completado' WHERE id = 'eeeeeeee-0000-0000-0000-000000000001';
""")
        assert r6.returncode == 0
        print("T6_STUDENT_A_TRIGGER_OWN: PASS")

        # T7: Student A tries to INSERT/UPDATE row attributed to Student B -> blocked by RLS/ACL
        r7 = psql_exec(cname, f"""
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '{A}', false);
INSERT INTO public.progreso_alumno (id, alumno_id, tipo_entidad, entidad_id, estado) VALUES ('eeeeeeee-0000-0000-0000-000000000099', '{B}', 'modulo', 'dddddddd-0000-0000-0000-000000000001', 'completado');
""")
        assert r7.returncode == 3 and "permission denied" in r7.stderr and count_skills(cname, B) == 0
        print("T7_STUDENT_A_INSERT_B_BLOCKED: PASS (ACL 42501, 0 rows for B)")

        # T8: Student A tries to reassign alumno_id on own row to Student B -> blocked by RLS WITH CHECK
        r8 = psql_exec(cname, f"""
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '{A}', false);
UPDATE public.progreso_alumno SET alumno_id = '{B}' WHERE id = 'eeeeeeee-0000-0000-0000-000000000001';
""")
        assert r8.returncode == 3 and "row-level security" in r8.stderr and count_skills(cname, B) == 0
        print("T8_STUDENT_A_REASSIGN_ALUMNO_ID_BLOCKED: PASS (RLS 42501, 0 rows for B)")

        # T9: Student A tries to trigger indirect evaluation of Student B via trigger_indirect_eval_b -> blocked 42501
        r9 = psql_exec(cname, f"""
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '{A}', false);
UPDATE public.dummy_indirect SET note = 'x' WHERE id = 1;
""")
        assert r9.returncode == 3 and "No autorizado" in r9.stderr and count_skills(cname, B) == 0
        print("T9_INDIRECT_TRIGGER_BYPASS_BLOCKED: PASS (42501, 0 rows for B)")

        # T10: Legitimate service_role backend operation evaluates Student B
        r10 = psql_exec(cname, f"SET ROLE service_role; SELECT set_config('request.jwt.claim.role', 'service_role', false); SELECT count(*) FROM public.evaluar_habilidades('{B}');")
        assert r10.returncode == 0 and count_skills(cname, B) == 1
        print("T10_SERVICE_ROLE_LEGIT: PASS (1 row for B)")

        # T11: Anon tries to trigger on progreso_alumno -> blocked ACL 42501
        r11 = psql_exec(cname, "SET ROLE anon; UPDATE public.progreso_alumno SET estado = 'completado';")
        assert r11.returncode == 3 and "permission denied" in r11.stderr
        print("T11_ANON_TRIGGER_BLOCKED: PASS (ACL 42501)")

        # T12: NULL UUID -> 22004
        r12 = psql_exec(cname, f"SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '{A}', false); SELECT * FROM public.evaluar_habilidades(NULL::uuid);")
        assert r12.returncode == 3 and "no puede ser NULL" in r12.stderr
        print("T12_NULL_UUID_BLOCKED: PASS (22004)")

        print("ALL_12_IDOR_AND_ACL_TESTS_PASSED")
    finally:
        if created:
            run(["docker", "stop", cname])


if __name__ == "__main__":
    main()
