const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceRole) {
    console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(url, serviceRole);

async function run() {
  const { data, error } = await supabase
    .from('servicios_alquiler')
    .update({ imagen_url: '/images/J80.jpg' })
    .eq('slug', 'alquiler-j80')
    .select();
  console.log('Update result:', data, 'Error:', error);
}

run();
