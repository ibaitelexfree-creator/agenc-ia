
const { createClient } = require('@supabase/supabase-js');

async function testSearch() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    const query = 'Jorge';
    console.log(`Searching for: ${query}`);

    const { data: matchedProfiles } = await supabase
        .from('profiles')
        .select('id')
        .or(`nombre.ilike.%${query}%,apellidos.ilike.%${query}%,email.ilike.%${query}%`);

    console.log('Matched profiles:', matchedProfiles?.length || 0);
    const matchedProfileIds = matchedProfiles?.map(p => p.id) || [];

    if (matchedProfileIds.length > 0) {
        const orString = `perfil_id.in.(${matchedProfileIds.join(',')})`;
        console.log('Or string:', orString);

        const { data: rentals, error } = await supabase
            .from('reservas_alquiler')
            .select('*')
            .or(orString)
            .limit(5);

        if (error) {
            console.error('Query Error:', error);
        } else {
            console.log('Found rentals:', rentals.length);
        }
    } else {
        console.log('No profiles matched.');
    }
}

testSearch();
