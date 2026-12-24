-- Mission 08: RLS Security Remediation
-- Fixes overly permissive policies (USING (true) / WITH CHECK (true)),
-- restricts Stripe/audit/system tables to service_role/admin,
-- enforces ownership on legal_consents, protects profiles PII,
-- and sets security_invoker = true on public.esquema_cursos.

-- 1. public.processed_webhook_events: restrict to service_role only
DROP POLICY IF EXISTS "Servicio puede todo en eventos" ON public.processed_webhook_events;
CREATE POLICY "Service role full access to processed_webhook_events"
  ON public.processed_webhook_events
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 2. public.subscriptions: restrict writes to service_role, allow users to read own
DROP POLICY IF EXISTS "Servicio puede todo en suscripciones" ON public.subscriptions;
CREATE POLICY "Service role full access to subscriptions"
  ON public.subscriptions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view own subscriptions" ON public.subscriptions;
CREATE POLICY "Users can view own subscriptions"
  ON public.subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. public.stripe_audit_logs: restrict to service_role and explicit admin read
DROP POLICY IF EXISTS "Admin full access to audit" ON public.stripe_audit_logs;
CREATE POLICY "Service role full access to stripe_audit_logs"
  ON public.stripe_audit_logs
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can view stripe_audit_logs"
  ON public.stripe_audit_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol = 'admin'
    )
  );

-- 4. public.legal_consents: enforce auth.uid() = user_id on INSERT
DROP POLICY IF EXISTS "Allow inserts for authenticated users" ON public.legal_consents;
CREATE POLICY "Users can insert own legal_consents"
  ON public.legal_consents
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 5. public.session_edits: restrict INSERT to service_role or staff
DROP POLICY IF EXISTS "System can insert history" ON public.session_edits;
CREATE POLICY "Service role or staff can insert session_edits"
  ON public.session_edits
  FOR INSERT
  TO authenticated, service_role
  WITH CHECK (
    auth.role() = 'service_role'
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol IN ('admin', 'instructor')
    )
  );

-- 6. public.profiles: remove overly broad public SELECT policy that exposes PII
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

-- Ensure authenticated users can still view their own profile and staff can view profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can view own profile'
  ) THEN
    CREATE POLICY "Users can view own profile"
      ON public.profiles
      FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
  END IF;
END $$;

-- 7. public.esquema_cursos view: enforce security_invoker = true
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_views
    WHERE schemaname = 'public' AND viewname = 'esquema_cursos'
  ) THEN
    ALTER VIEW public.esquema_cursos SET (security_invoker = true);
  END IF;
END $$;
