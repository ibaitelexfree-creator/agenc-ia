import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { StripeHandlers } from '@/lib/stripe/webhook-handlers';
import { resend, DEFAULT_FROM_EMAIL } from '@/lib/resend';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function GET() {
    return NextResponse.json({ message: 'Stripe Webhook Endpoint is Running' });
}

export async function POST(request: Request) {
    if (!stripe) {
        return NextResponse.json({ error: 'Stripe configuration missing' }, { status: 503 });
    }

    const supabase = createAdminClient() as any;
    const handlers = new StripeHandlers(supabase);

    try {
        const body = await request.text();
        const signature = headers().get('stripe-signature') as string;

        let event: Stripe.Event;

        try {
            event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
        } catch (err: unknown) {
            console.error(`❌ Webhook Signature failed: ${(err as Error).message}`);
            return NextResponse.json({ error: `Webhook Error: ${(err as Error).message}` }, { status: 400 });
        }

        console.log(`🛎️  WEBHOOK RECEIVED: ${event.type} [${event.id}]`);

        // 1. Audit Log (Source of Truth)
        // We try-catch this because if the table doesn't exist yet, we still want to process the payment
        let auditLogId: string | null = null;
        try {
            const { data: auditLog } = await supabase
                .from('stripe_audit_logs')
                .insert({
                    stripe_event_id: event.id,
                    event_type: event.type,
                    payload: event,
                    status: 'pending'
                })
                .select('id')
                .single();
            auditLogId = auditLog?.id;
        } catch (auditError) {
            console.warn(`⚠️ Audit Log Table Missing or Error:`, auditError);
        }

        // 2. Atomic Idempotency Claim (processed_webhook_events)
        const { error: claimError } = await supabase
            .from('processed_webhook_events')
            .insert({
                stripe_event_id: event.id,
                event_type: event.type
            });

        if (claimError) {
            if (claimError.code === '23505' || claimError.message?.toLowerCase().includes('duplicate')) {
                console.log(`♻️  DUPLICATE EVENT: ${event.id} (Skipping)`);
                return NextResponse.json({ received: true, duplicate: true });
            }
            throw claimError;
        }

        // 3. Main Processing Logic
        try {
            switch (event.type) {
                case 'checkout.session.completed':
                    await handlers.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
                    break;

                case 'invoice.paid': {
                    const invoice = event.data.object as any;
                    const subscriptionId = invoice.subscription as string;
                    if (subscriptionId) {
                        const { data: subData } = await supabase
                            .from('subscriptions')
                            .update({
                                status: 'active',
                                current_period_end: new Date(invoice.period_end * 1000).toISOString()
                            })
                            .eq('stripe_subscription_id', subscriptionId)
                            .select('user_id')
                            .single();

                        if (subData?.user_id) {
                            await supabase.from('profiles').update({
                                status_socio: 'activo',
                                fecha_fin_periodo: new Date(invoice.period_end * 1000).toISOString()
                            }).eq('id', subData.user_id);
                        }
                    }
                    break;
                }

                case 'customer.subscription.updated':
                    await handlers.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
                    break;

                case 'customer.subscription.deleted': {
                    const subscription = event.data.object as any;
                    const { data: subData } = await supabase
                        .from('subscriptions')
                        .update({ status: 'canceled' })
                        .eq('stripe_subscription_id', subscription.id)
                        .select('user_id')
                        .single();

                    if (subData?.user_id) {
                        await supabase.from('profiles').update({
                            status_socio: 'no_socio',
                            stripe_subscription_id: null
                        }).eq('id', subData.user_id);
                    }
                    break;
                }

                case 'invoice.payment_failed':
                    console.warn(`⚠️  PAYMENT FAILED for session: ${(event.data.object as any).id}`);
                    // (Additional logic can be added to handlers to notify users)
                    break;

                default:
                    console.log(`ℹ️  Unhandled event type: ${event.type}`);
            }

            // 4. Update Audit Log
            if (auditLogId) {
                await supabase.from('stripe_audit_logs')
                    .update({ status: 'processed', processed_at: new Date().toISOString() })
                    .eq('id', auditLogId);
            }

        } catch (processError) {
            console.error(`💥 ERROR PROCESSING EVENT ${event.type}:`, processError);

            // Release idempotency claim so Stripe can retry failed processing
            await supabase
                .from('processed_webhook_events')
                .delete()
                .eq('stripe_event_id', event.id);

            if (auditLogId) {
                await supabase.from('stripe_audit_logs')
                    .update({ status: 'failed', error_message: (processError as Error).message })
                    .eq('id', auditLogId);
            }

            // Send instant alert email to staff
            try {
                if (resend) {
                    await resend.emails.send({
                        from: DEFAULT_FROM_EMAIL,
                        to: 'info@getxobelaeskola.com',
                        subject: `🚨 ALERTA: Fallo de Webhook Stripe (${event.type})`,
                        html: `
                            <h2>Error al procesar evento de Stripe</h2>
                            <p><strong>Tipo de Evento:</strong> ${event.type}</p>
                            <p><strong>ID de Evento:</strong> ${event.id}</p>
                            <p><strong>Error:</strong> ${(processError as Error).message}</p>
                            <p><strong>ID de Audit Log:</strong> ${auditLogId || 'No creado'}</p>
                            <hr />
                            <p>Por favor, revisa la base de datos de Supabase (tabla <code>stripe_audit_logs</code>) y el dashboard de Stripe para comprobar si el pago se completó correctamente y necesita ser matriculado manualmente.</p>
                        `
                    });
                }
            } catch (emailErr) {
                console.error('Failed to send webhook failure alert email:', emailErr);
            }

            // Return 500 so Stripe retries
            return NextResponse.json({ error: (processError as Error).message }, { status: 500 });
        }

        return NextResponse.json({ received: true });
    } catch (err: unknown) {
        console.error('🔥 CRITICAL WEBHOOK ERROR:', err);
        return NextResponse.json({ error: (err as Error).message }, { status: 500 });
    }
}
