export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const dns = await import(/* webpackIgnore: true */ 'dns');
    if (dns.setDefaultResultOrder) {
      dns.setDefaultResultOrder('ipv4first');
    }

    const { isDevelopTarget, validateDevelopSupabaseEnv, validateDevelopAppUrl } = await import(
      './lib/supabase/env-validation.mjs'
    );
    if (isDevelopTarget()) {
      const supaResult = validateDevelopSupabaseEnv();
      if (!supaResult.ok) {
        console.error('[startup][env-validation] DEVELOP Supabase env errors:', supaResult.errors);
      }
      const appUrlResult = validateDevelopAppUrl();
      if (!appUrlResult.ok) {
        console.error('[startup][env-validation] DEVELOP App URL errors:', appUrlResult.errors);
      }
    }
  }
}
