'use server';

import { stripe } from '@/lib/stripe';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { StripeHandlers } from '@/lib/stripe/webhook-handlers';

const STRIPE_SESSION_ID_RE = /^cs_(test|live)_[A-Za-z0-9_]+$/;

export async function verifyPaymentSync(sessionId: string) {
    const trimmedSessionId = typeof sessionId === 'string' ? sessionId.trim() : '';
    if (!trimmedSessionId || !STRIPE_SESSION_ID_RE.test(trimmedSessionId)) {
        return { success: false, error: 'Invalid session ID' };
    }

    try {
        const userClient = await createClient();
        const { data: { user }, error: authError } = await userClient.auth.getUser();
        if (authError || !user) {
            return { success: false, error: 'Unauthorized' };
        }

        if (!stripe) {
            return { success: false, error: 'Stripe configuration missing' };
        }

        const session = await stripe.checkout.sessions.retrieve(trimmedSessionId);

        const ownerId = session.metadata?.user_id || session.client_reference_id;
        const sessionEmail = session.customer_details?.email || session.customer_email;
        const isOwnerById = Boolean(ownerId && ownerId === user.id);
        const isOwnerByEmail = Boolean(!ownerId && sessionEmail && user.email && sessionEmail.toLowerCase() === user.email.toLowerCase());
        if (!isOwnerById && !isOwnerByEmail) {
            return { success: false, error: 'Forbidden' };
        }

        if (session.payment_status !== 'paid') {
            return { success: false, error: 'Payment not completed' };
        }

        const supabase = createAdminClient() as any;

        // Idempotency check: Does it already exist in the database?
        const { mode } = session.metadata || {};

        if (mode === 'course' || mode === 'edition') {
            const { data } = await supabase.from('inscripciones').select('id').eq('stripe_session_id', trimmedSessionId).maybeSingle();
            if (data) return { success: true }; // Already processed by webhook
        } else if (mode === 'rental_test' || mode === 'rental') {
            const { data } = await supabase.from('reservas_alquiler').select('id').eq('stripe_session_id', trimmedSessionId).maybeSingle();
            if (data) return { success: true }; // Already processed by webhook
        } else if (mode === 'subscription') {
            const { data } = await supabase.from('subscriptions').select('id').eq('stripe_session_id', trimmedSessionId).maybeSingle();
            if (data) return { success: true }; // Already processed by webhook
        } else if (mode === 'bono_horas' || session.metadata?.purchase_type === 'bono_horas') {
            const { data } = await supabase.from('movimientos_bono').select('id').eq('descripcion', `Compra de bono: ${trimmedSessionId}`).maybeSingle();
            if (data) return { success: true }; // Already processed by webhook
        }

        // Process it synchronously using the same handlers as the webhook!
        const handlers = new StripeHandlers(supabase);
        await handlers.handleCheckoutCompleted(session);

        return { success: true };
    } catch (e: unknown) {
        console.error('Error in sync verification:', e);
        return { success: false, error: 'Payment verification failed' };
    }
}
