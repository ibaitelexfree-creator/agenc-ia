import hashlib
import os
import subprocess
import sys
import time

CONTAINER = f"getxo-sec-fix-{os.getpid()}"
IMAGE = "postgres:17-alpine"
DB = "rls_fixture_local"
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
CREATE FUNCTION public.add_xp(p_user_id uuid, p_amount integer) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ SELECT 1; $$;
CREATE FUNCTION public.completar_desafio_diario(p_desafio_id uuid, p_respuesta integer) RETURNS jsonb LANGUAGE sql SECURITY DEFINER AS $$ SELECT '{}'::jsonb; $$;
CREATE FUNCTION public.es_staff() RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$ SELECT true; $$;
CREATE FUNCTION public.evaluar_habilidades(p_alumno_id uuid) RETURNS record LANGUAGE sql SECURITY DEFINER AS $$ SELECT ROW(1); $$;
CREATE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$ BEGIN RETURN NEW; END; $$;
CREATE FUNCTION public.merge_respuestas_autosave(p_intento_id uuid, p_alumno_id uuid, p_respuestas jsonb, p_timestamp timestamp with time zone) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ SELECT 1; $$;
CREATE FUNCTION public.registrar_actividad_alumno(p_alumno_id uuid) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ SELECT 1; $$;
CREATE FUNCTION public.verificar_desbloqueos_dependencias(p_alumno_id uuid) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ SELECT 1; $$;
"""

def run_psql(sql):
    return subprocess.run(
        ["docker", "exec", "-i", CONTAINER, "psql", "-U", "postgres", "-d", DB, "-v", "ON_ERROR_STOP=1"],
        input=sql, text=True, capture_output=True
    )

def main():
    with open(MIGRATION, "rb") as f:
        raw_bytes = f.read()
    print("MIGRATION_SHA256:", hashlib.sha256(raw_bytes).hexdigest())
    rem_sql = raw_bytes.decode("utf-8")

    created = False
    try:
        subprocess.run(
            ["docker", "run", "-d", "--name", CONTAINER, "-e", "POSTGRES_PASSWORD=rls_local_pw",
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

        r_setup = run_psql(setup_sql)
        if r_setup.returncode != 0:
            print("SETUP_EXIT:", r_setup.returncode, r_setup.stderr)
            sys.exit(r_setup.returncode)

        r_mig = run_psql("BEGIN;\n" + rem_sql + "\nROLLBACK;\n")
        print("TRANSACTIONAL_MIGRATION_EXIT:", r_mig.returncode)
        print(r_mig.stderr.strip())

        r_chk = run_psql("SELECT proconfig FROM pg_proc WHERE proname = 'add_xp';")
        print("ROLLBACK_BY_CONNECTION_CLOSE_PROCONFIG:", r_chk.stdout.strip())
        sys.exit(r_mig.returncode)
    finally:
        if created:
            subprocess.run(["docker", "rm", "-f", CONTAINER], capture_output=True)

if __name__ == "__main__":
    main()
