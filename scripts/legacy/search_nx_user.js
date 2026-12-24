
const { createClient } = require('@supabase/supabase-js');
async function run() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
    console.log('Searching for "NUEVO USUARIO" in profiles...');
    const { data, error } = await supabase.from('profiles')
        .select('*')
        .or('nombre.ilike.%NUEVO%,apellidos.ilike.%NUEVO%,nombre.ilike.%USUARIO%,apellidos.ilike.%USUARIO%');

    if (error) {
        console.error('Error:', error);
    } else {
        console.log('Results:', data.length);
        data.slice(0, 10).forEach(p => console.log(`- ${p.nombre} ${p.apellidos} (${p.email})`));
    }
}
run();
