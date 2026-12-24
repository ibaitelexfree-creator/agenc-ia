
const { createClient } = require('@supabase/supabase-js');
async function run() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
    console.log('Searching for "ana" in profiles with name "Nuevo Usuario"...');
    const { data, error } = await supabase.from('profiles')
        .select('nombre, apellidos, email')
        .eq('nombre', 'Nuevo')
        .eq('apellidos', 'Usuario')
        .ilike('email', '%ana%');

    if (error) {
        console.error('Error:', error);
    } else {
        console.log('Results:', data.length);
        data.forEach(p => console.log(`- ${p.email}`));
    }
}
run();
