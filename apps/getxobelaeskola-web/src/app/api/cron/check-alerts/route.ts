
import { NextResponse } from 'next/server';
import { fetchEuskalmetAlerts } from '@/lib/euskalmet';
import { resend, DEFAULT_FROM_EMAIL } from '@/lib/resend';
import { escapeHtml, timingSafeEqualSecret } from '@/lib/security/validation';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret) {
        return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const authHeader = req.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!timingSafeEqualSecret(token, cronSecret)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const alerts = await fetchEuskalmetAlerts();

        // Filter alerts for the area (Costa Bizkaia)
        // Euskalmet alerts usually have a 'level' (amarillo, naranja, rojo) and 'description'
        if (alerts && alerts.length > 0) {
            const activeAlerts = alerts.filter((a: any) => a.level !== 'verde' && a.level !== 'green');

            if (activeAlerts.length > 0) {
                // Formatting for email
                const emailContent = activeAlerts.map((a: any) => `
                    <h3>ALERTA: ${escapeHtml(a.phenomenon || 'Meteorológica')}</h3>
                    <p><strong>Nivel:</strong> ${escapeHtml(a.level)}</p>
                    <p><strong>Comienzo:</strong> ${escapeHtml(a.start || '---')}</p>
                    <p><strong>Fin:</strong> ${escapeHtml(a.end || '---')}</p>
                    <p>${escapeHtml(a.description || '')}</p>
                `).join('<hr/>');

                if (resend) {
                    await resend.emails.send({
                        from: DEFAULT_FROM_EMAIL,
                        to: ['info@getxobelaeskola.com'],
                        subject: `⚠️ ADVERTENCIA METEOROLÓGICA: ${activeAlerts.length} Alertas Activas`,
                        html: `
                            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                                <h2 style="color: #d32f2f;">Avisos Meteorológicos Euskalmet - Getxo</h2>
                                <p>Se han detectado avisos activos para la zona de Costa Bizkaia:</p>
                                ${emailContent}
                                <br/>
                                <p style="font-size: 10px; color: #999;">Este es un aviso automático del sistema de Getxo Bela Eskola.</p>
                            </div>
                        `
                    });

                    return NextResponse.json({ success: true, email_sent: true, alerts_count: activeAlerts.length });
                } else {
                    return NextResponse.json({ success: true, email_sent: false, note: 'Resend not configured' });
                }
            }
        }

        return NextResponse.json({ success: true, alerts_found: 0 });

    } catch (error) {
        console.error('Cron Alert Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
