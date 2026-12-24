const { createClient } = require('@supabase/supabase-js');
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceRole) {
    console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(url, serviceRole);

async function inspect() {
    console.log('--- DESAFIOS DIARIOS ---');
    const { data, error } = await supabase.from('desafios_diarios').select('*');
    if (error) console.error(error);
    else console.log(JSON.stringify(data, null, 2));
}

inspect();
