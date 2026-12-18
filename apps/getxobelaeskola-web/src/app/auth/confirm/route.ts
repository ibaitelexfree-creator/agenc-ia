import { type EmailOtpType } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sanitizeReturnTo } from '@/lib/security/url-validator';
import { getPublicOrigin } from '@/lib/security/origin-resolver';

const VALID_OTP_TYPES: ReadonlySet<EmailOtpType> = new Set([
    'email',
    'signup',
    'recovery',
    'invite',
    'magiclink',
    'email_change',
]);

const SUPPORTED_LOCALES = new Set(['es', 'eu', 'en', 'fr']);

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const tokenHash = searchParams.get('token_hash');
    const typeParam = searchParams.get('type');
    const origin = getPublicOrigin(request);

    const rawNext = searchParams.get('next');
    const sanitizedNext = sanitizeReturnTo(rawNext, origin);

    const localeMatch = sanitizedNext?.match(/^\/([a-z]{2})(\/|$)/);
    const localeParam = searchParams.get('locale');
    const locale =
        (localeMatch && SUPPORTED_LOCALES.has(localeMatch[1]) ? localeMatch[1] : null) ||
        (localeParam && SUPPORTED_LOCALES.has(localeParam) ? localeParam : 'es');

    if (tokenHash && typeParam && VALID_OTP_TYPES.has(typeParam as EmailOtpType)) {
        const supabase = createClient();
        const { error } = await supabase.auth.verifyOtp({
            type: typeParam as EmailOtpType,
            token_hash: tokenHash,
        });

        if (!error) {
            const safeNext = sanitizedNext || `/${locale}/auth/login?registered=true`;
            return NextResponse.redirect(`${origin}${safeNext}`);
        }
    }

    return NextResponse.redirect(`${origin}/${locale}/auth/login?error=auth_confirm_error`);
}
