# RLS Policy Matrix — Mission 08

## Remediated High-Risk Policies

| Table | Previous Policy | Risk | Remediated Policy |
| :--- | :--- | :--- | :--- |
| `public.processed_webhook_events` | `"Servicio puede todo en eventos"` (`FOR ALL USING (true)`) | **CRITICAL** | `TO service_role USING (true) WITH CHECK (true)` |
| `public.subscriptions` | `"Servicio puede todo en suscripciones"` (`FOR ALL USING (true)`) | **CRITICAL** | `TO service_role` for `ALL`; `TO authenticated USING (auth.uid() = user_id)` for `SELECT` |
| `public.stripe_audit_logs` | `"Admin full access to audit"` (`FOR ALL USING (true)`) | **CRITICAL** | `TO service_role` for `ALL`; `TO authenticated` `SELECT` only if `profiles.rol = 'admin'` |
| `public.legal_consents` | `"Allow inserts for authenticated users"` (`WITH CHECK (true)`) | **HIGH** | `TO authenticated` `INSERT` `WITH CHECK (auth.uid() = user_id)` |
| `public.session_edits` | `"System can insert history"` (`WITH CHECK (true)`) | **HIGH** | `INSERT` restricted to `service_role` or `profiles.rol IN ('admin', 'instructor')` |
| `public.profiles` | `"Public profiles are viewable by everyone"` (`USING (true)` / `is_public = true`) | **HIGH** | Dropped public `SELECT` policy; `authenticated` can `SELECT` own profile (`auth.uid() = id`) |
| `public.esquema_cursos` (View) | `security_invoker = false` (default) | **LOW** | `ALTER VIEW public.esquema_cursos SET (security_invoker = true)` |
