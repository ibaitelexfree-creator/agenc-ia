const { createClient } = require('@supabase/supabase-js');
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceRole) {
    throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
}

const supabase = createClient(url, serviceRole);

async function inspect() {
    console.log('--- USER ROLES & EMAILS ---');
    // Get profiles with rol = 'instructor' or similar
    const { data: perfiles, error: perErr } = await supabase
        .from('profiles')
        .select('id, email, nombre, rol')
        .in('rol', ['admin', 'staff', 'instructor', 'superadmin'])
        .limit(20);
    
    if (perErr) {
        console.error(perErr);
    } else {
        console.log('Perfiles found:', perfiles);
    }
}

inspect();
