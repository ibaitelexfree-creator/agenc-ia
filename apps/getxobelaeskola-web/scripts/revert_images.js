const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceRole) {
    console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(url, serviceRole);

async function run() {
    console.log('\n=== REVERTING unauthorized image changes ===\n');

    // Revert #26 Omega con patrón → back to null (was null before)
    const r1 = await supabase
        .from('servicios_alquiler')
        .update({ imagen_url: null })
        .eq('id', '7bb96eda-6fd4-49c8-912a-7ce7cf9e4356');
    console.log(r1.error ? `❌ #26: ${r1.error.message}` : '✅ #26 Omega con patrón → null (reverted)');

    // Revert #27 Tarpon con patrón → back to null (was null before)
    const r2 = await supabase
        .from('servicios_alquiler')
        .update({ imagen_url: null })
        .eq('id', '3a212620-3580-4ba1-8dbf-f0f591247019');
    console.log(r2.error ? `❌ #27: ${r2.error.message}` : '✅ #27 Tarpon con patrón → null (reverted)');

    console.log('\nDone! Items 26 & 27 reverted to original state (null → code fallback)');
}

run();
