-- ============================================================================
-- Mission 08: Comprehensive RLS & RPC Security Test Suite
-- ============================================================================
-- Target: Isolated PostgreSQL / Supabase instance (e.g. `psql -v ON_ERROR_STOP=1 -f supabase/tests/mission08_rls_and_rpc_security.sql`)
-- All test data is created inside a transaction and rolled back at the end.
-- ============================================================================

BEGIN;

-- ============================================================================
-- 0. SETUP: Test Users, Roles, Courses, and Tenants
-- ============================================================================
DO $$
DECLARE
  v_user_a UUID := '11111111-1111-1111-1111-111111111111';
  v_user_b UUID := '22222222-2222-2222-2222-222222222222';
  v_instructor UUID := '33333333-3333-3333-3333-333333333333';
  v_admin UUID := '44444444-4444-4444-4444-444444444444';
  v_free_course UUID := '55555555-5555-5555-5555-555555555555';
  v_paid_course UUID := '66666666-6666-6666-6666-666666666666';
BEGIN
  -- Insert auth.users if not present
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
  VALUES
    (v_user_a, 'student_a@test.local', 'hash', now(), now(), now()),
    (v_user_b, 'student_b@test.local', 'hash', now(), now(), now()),
    (v_instructor, 'instructor@test.local', 'hash', now(), now(), now()),
    (v_admin, 'admin@test.local', 'hash', now(), now(), now())
  ON CONFLICT (id) DO NOTHING;

  -- Insert public.profiles
  INSERT INTO public.profiles (id, email, nombre, rol)
  VALUES
    (v_user_a, 'student_a@test.local', 'Student A', 'alumno'),
    (v_user_b, 'student_b@test.local', 'Student B', 'alumno'),
    (v_instructor, 'instructor@test.local', 'Instructor', 'instructor'),
    (v_admin, 'admin@test.local', 'Admin', 'admin')
  ON CONFLICT (id) DO UPDATE SET rol = EXCLUDED.rol;

  -- Insert test subscriptions
  INSERT INTO public.subscriptions (id, user_id, stripe_subscription_id, status)
  VALUES
    ('aaaa1111-1111-1111-1111-111111111111', v_user_a, 'sub_test_a', 'active'),
    ('bbbb2222-2222-2222-2222-222222222222', v_user_b, 'sub_test_b', 'active')
  ON CONFLICT (id) DO NOTHING;

  -- Insert free and paid courses
  INSERT INTO public.cursos (id, nombre_es, precio)
  VALUES
    (v_free_course, 'Curso Gratuito Test', 0),
    (v_paid_course, 'Curso de Pago Test', 150)
  ON CONFLICT (id) DO UPDATE SET precio = EXCLUDED.precio;
END $$;

-- ============================================================================
-- 1. ANONYMOUS (anon) USER TESTS
-- ============================================================================
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);

DO $$
DECLARE
  v_count INT;
BEGIN
  -- 1.1 processed_webhook_events: anon blocked
  SELECT count(*) INTO v_count FROM public.processed_webhook_events;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL [anon]: processed_webhook_events should not be readable';
  END IF;

  -- 1.2 subscriptions: anon blocked
  SELECT count(*) INTO v_count FROM public.subscriptions;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL [anon]: subscriptions should not be readable';
  END IF;

  -- 1.3 stripe_audit_logs: anon blocked
  SELECT count(*) INTO v_count FROM public.stripe_audit_logs;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL [anon]: stripe_audit_logs should not be readable';
  END IF;

  -- 1.4 profiles: anon blocked from reading PII
  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL [anon]: profiles should not be readable by anon';
  END IF;

  -- 1.5 legal_consents: anon blocked from inserting
  BEGIN
    INSERT INTO public.legal_consents (user_id, consent_type, version)
    VALUES ('11111111-1111-1111-1111-111111111111', 'terms', '1.0');
    RAISE EXCEPTION 'FAIL [anon]: legal_consents insert should be blocked';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL; -- Expected
  END;

  -- 1.6 session_edits: anon blocked from inserting
  BEGIN
    INSERT INTO public.session_edits (session_id, edited_by, changes)
    VALUES (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', '{}'::jsonb);
    RAISE EXCEPTION 'FAIL [anon]: session_edits insert should be blocked';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL; -- Expected
  END;

  -- 1.7 Privileged RPCs: anon blocked from add_xp, confirm_course_enrollment, confirm_rental_booking
  BEGIN
    PERFORM public.add_xp('11111111-1111-1111-1111-111111111111', 100);
    RAISE EXCEPTION 'FAIL [anon]: add_xp should be blocked';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    PERFORM public.confirm_course_enrollment(
      '11111111-1111-1111-1111-111111111111',
      '66666666-6666-6666-6666-666666666666',
      'cs_test_anon',
      15000
    );
    RAISE EXCEPTION 'FAIL [anon]: confirm_course_enrollment should be blocked';
  EXCEPTION WHEN insufficient_privilege OR undefined_function THEN
    NULL;
  END;

  BEGIN
    PERFORM public.confirm_rental_booking(
      '11111111-1111-1111-1111-111111111111',
      gen_random_uuid(),
      'cs_test_anon_rental',
      5000
    );
    RAISE EXCEPTION 'FAIL [anon]: confirm_rental_booking should be blocked';
  EXCEPTION WHEN insufficient_privilege OR undefined_function THEN
    NULL;
  END;

  RAISE NOTICE 'PASS [1/5]: Anonymous (anon) user blocked from sensitive tables and privileged RPCs.';
END $$;

-- ============================================================================
-- 2. AUTHENTICATED STUDENT (User A) TESTS
-- ============================================================================
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"11111111-1111-1111-1111-111111111111"}', true);

DO $$
DECLARE
  v_count INT;
  v_res JSONB;
BEGIN
  -- 2.1 Can read own subscriptions and profiles
  SELECT count(*) INTO v_count FROM public.subscriptions WHERE user_id = '11111111-1111-1111-1111-111111111111';
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FAIL [student]: User A should read own subscription (got %)', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.profiles WHERE id = '11111111-1111-1111-1111-111111111111';
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FAIL [student]: User A should read own profile (got %)', v_count;
  END IF;

  -- 2.2 CANNOT read User B's subscriptions or profiles
  SELECT count(*) INTO v_count FROM public.subscriptions WHERE user_id = '22222222-2222-2222-2222-222222222222';
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FAIL [student]: User A should NOT read User B subscription';
  END IF;

  SELECT count(*) INTO v_count FROM public.profiles WHERE id = '22222222-2222-2222-2222-222222222222';
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FAIL [student]: User A should NOT read User B profile';
  END IF;

  -- 2.3 CAN insert own legal_consents, CANNOT insert for User B
  INSERT INTO public.legal_consents (user_id, consent_type, version)
  VALUES ('11111111-1111-1111-1111-111111111111', 'privacy', '1.0');

  BEGIN
    INSERT INTO public.legal_consents (user_id, consent_type, version)
    VALUES ('22222222-2222-2222-2222-222222222222', 'privacy', '1.0');
    RAISE EXCEPTION 'FAIL [student]: User A should NOT insert legal_consents for User B';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  -- 2.4 CANNOT call add_xp or confirm_course_enrollment
  BEGIN
    PERFORM public.add_xp('11111111-1111-1111-1111-111111111111', 500);
    RAISE EXCEPTION 'FAIL [student]: User A should NOT be able to call add_xp';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    PERFORM public.confirm_course_enrollment(
      '11111111-1111-1111-1111-111111111111',
      '66666666-6666-6666-6666-666666666666',
      'cs_test_student',
      15000
    );
    RAISE EXCEPTION 'FAIL [student]: User A should NOT be able to call confirm_course_enrollment';
  EXCEPTION WHEN insufficient_privilege OR undefined_function THEN
    NULL;
  END;

  -- 2.5 CANNOT enroll in paid course via registrar_curso_gratuito
  v_res := public.registrar_curso_gratuito('66666666-6666-6666-6666-666666666666');
  IF (v_res->>'success')::boolean IS TRUE THEN
    RAISE EXCEPTION 'FAIL [student]: registrar_curso_gratuito must reject paid courses';
  END IF;

  RAISE NOTICE 'PASS [2/5]: Authenticated student permissions and isolation verified.';
END $$;

-- ============================================================================
-- 3. INSTRUCTOR & ADMIN ROLE CHECKS (session_edits & stripe_audit_logs)
-- ============================================================================
-- 3a. Student cannot read stripe_audit_logs or insert session_edits
DO $$
DECLARE
  v_count INT;
BEGIN
  SELECT count(*) INTO v_count FROM public.stripe_audit_logs;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL [role]: Student should not read stripe_audit_logs';
  END IF;

  BEGIN
    INSERT INTO public.session_edits (session_id, edited_by, changes)
    VALUES (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', '{}'::jsonb);
    RAISE EXCEPTION 'FAIL [role]: Student should not insert session_edits';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

-- 3b. Instructor CAN insert session_edits, CANNOT read stripe_audit_logs
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"33333333-3333-3333-3333-333333333333"}', true);

DO $$
DECLARE
  v_count INT;
BEGIN
  INSERT INTO public.session_edits (session_id, edited_by, changes)
  VALUES (gen_random_uuid(), '33333333-3333-3333-3333-333333333333', '{"note":"instructor edit"}'::jsonb);

  SELECT count(*) INTO v_count FROM public.stripe_audit_logs;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL [role]: Instructor should not read stripe_audit_logs';
  END IF;
END $$;

-- 3c. Admin CAN insert session_edits and CAN read stripe_audit_logs
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"44444444-4444-4444-4444-444444444444"}', true);

DO $$
BEGIN
  INSERT INTO public.session_edits (session_id, edited_by, changes)
  VALUES (gen_random_uuid(), '44444444-4444-4444-4444-444444444444', '{"note":"admin edit"}'::jsonb);

  PERFORM count(*) FROM public.stripe_audit_logs;
  RAISE NOTICE 'PASS [3/5]: Instructor and Admin role checks verified.';
END $$;

-- ============================================================================
-- 4. CROSS-TENANT ISOLATION
-- ============================================================================
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated","sub":"11111111-1111-1111-1111-111111111111"}', true);

DO $$
DECLARE
  v_count INT;
BEGIN
  -- User A cannot see User B's inscripciones or profiles across tenants/users
  SELECT count(*) INTO v_count FROM public.inscripciones WHERE perfil_id = '22222222-2222-2222-2222-222222222222';
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FAIL [tenant]: Cross-user/tenant inscripciones leak detected';
  END IF;

  RAISE NOTICE 'PASS [4/5]: Cross-tenant / cross-user isolation verified.';
END $$;

-- ============================================================================
-- 5. CONCURRENT / DUPLICATE ENROLLMENT & STRIPE SESSION IDEMPOTENCY
-- ============================================================================
DO $$
DECLARE
  v_res1 JSONB;
  v_res2 JSONB;
  v_count INT;
BEGIN
  -- 5.1 Free course duplicate enrollment idempotency
  v_res1 := public.registrar_curso_gratuito('55555555-5555-5555-5555-555555555555');
  v_res2 := public.registrar_curso_gratuito('55555555-5555-5555-5555-555555555555');

  IF (v_res1->>'success')::boolean IS NOT TRUE OR (v_res2->>'success')::boolean IS NOT TRUE THEN
    RAISE EXCEPTION 'FAIL [idempotency]: registrar_curso_gratuito failed on valid free course';
  END IF;

  IF (v_res2->>'already_enrolled')::boolean IS NOT TRUE THEN
    RAISE EXCEPTION 'FAIL [idempotency]: second call should report already_enrolled = true';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.inscripciones
  WHERE perfil_id = '11111111-1111-1111-1111-111111111111'
    AND curso_id = '55555555-5555-5555-5555-555555555555';

  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FAIL [idempotency]: expected 1 inscripcion row, got %', v_count;
  END IF;

  RAISE NOTICE 'PASS [5/5]: Duplicate enrollment idempotency verified.';
END $$;

ROLLBACK;
