
const { createClient } = require('@supabase/supabase-js');
async function run() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
    const { data, error } = await supabase.from('profiles').select('*').limit(1);
    if (data && data[0]) {
        console.log('Profiles Columns:', Object.keys(data[0]).join(', '));
    } else {
        console.log('No data or error:', error);
    }
}
run();
