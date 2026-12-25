const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceRole) {
    console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(url, serviceRole);

async function run() {
    const { data, error } = await supabase
        .from('servicios_alquiler')
        .select('*')
        .eq('activo', true)
        .order('precio_base', { ascending: true });

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('\n=== ALL ACTIVE RENTAL SERVICES ===\n');
    data.forEach((item, i) => {
        const name = item.nombre_es || item.slug;
        console.log(`#${String(i + 1).padStart(2, '0')} | id:${String(item.id).padStart(3)} | ${name.padEnd(45)} | ${String(item.precio_base).padStart(4)}e | img: ${item.imagen_url}`);
    });
}

run();
