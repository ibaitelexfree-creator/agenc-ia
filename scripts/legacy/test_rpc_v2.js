const { createClient } = require('@supabase/supabase-js');

async function run() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    console.log('Testing RPC exec_sql with SELECT 1');
    const { data, error } = await supabase.rpc('exec_sql', { sql: 'SELECT 1 as result' });
    if (error) {
        console.error('Error:', error);
    } else {
        console.log('Data:', data);
    }
}

run();
