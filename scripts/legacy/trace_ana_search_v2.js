
const { createClient } = require('@supabase/supabase-js');
async function run() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
    console.log('Checking rentals with "ana" in fields...');
    const { data: rentals, error } = await supabase.from('reservas_alquiler')
        .select('*')
        .or('opcion_seleccionada.ilike.%ana%,estado_entrega.ilike.%ana%,estado_pago.ilike.%ana%')
        .limit(10);

    if (error) {
        console.error('Error:', error);
    } else {
        console.log('Results:', rentals.length);
        rentals.forEach(r => {
            console.log(`- Rental ID: ${r.id}`);
            console.log(`  Opcion: ${r.opcion_seleccionada}`);
            console.log(`  Entreg: ${r.estado_entrega}`);
            console.log(`  Pago: ${r.estado_pago}`);
        });
    }
}
run();
