const { createClient } = require('@supabase/supabase-js');

async function checkDatabase() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    console.log('--- Checking reservas_alquiler data ---');
    const { data: rentals, error: rError } = await supabase
        .from('reservas_alquiler')
        .select('*')
        .limit(5);

    if (rError) console.error('Error fetching rentals:', rError);
    else console.log('Sample rentals:', JSON.stringify(rentals, null, 2));

    console.log('\n--- Checking profiles data ---');
    const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);

    if (pError) console.error('Error fetching profiles:', pError);
    else console.log('Sample profile:', JSON.stringify(profiles, null, 2));

    console.log('\n--- Checking servicios_alquiler data ---');
    const { data: services, error: sError } = await supabase
        .from('servicios_alquiler')
        .select('*')
        .limit(1);

    if (sError) console.error('Error fetching services:', sError);
    else console.log('Sample service:', JSON.stringify(services, null, 2));
}

checkDatabase();
