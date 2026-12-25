
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseServiceRoleKey) {
    throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
}
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function findAdmin() {
    const { data: profiles, error } = await supabase
        .from('profiles')
        .select('email, rol')
        .eq('rol', 'admin')
        .limit(1);

    if (error) {
        console.error(error);
        return;
    }
    console.log('Admin found:', profiles[0]?.email);
}

findAdmin();
