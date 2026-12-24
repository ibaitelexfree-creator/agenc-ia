
const { createClient } = require('@supabase/supabase-js');

async function run() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    const { data, error } = await supabase.from('cursos').select('id, nombre_es, imagen_url');
    if (error) {
        console.error(error);
    } else {
        data.forEach(c => console.log(`${c.id} | ${c.nombre_es} | ${c.imagen_url}`));
    }
}

run();
