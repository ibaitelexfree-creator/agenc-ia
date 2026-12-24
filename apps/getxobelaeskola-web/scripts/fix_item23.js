const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceRole) {
    console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(url, serviceRole);

async function run() {
    // #23 Omega/Raquero sin patrón (140€) → use course-raquero-students.webp (Raquero on the water, not J80!)
    const { error } = await supabase
        .from('servicios_alquiler')
        .update({ imagen_url: '/images/alquiler-raquero.jpg' })
        .eq('id', '173df7e4-dbbb-4fcc-94d2-e657e6933232');

    if (error) console.error('❌ Error:', error.message);
    else console.log('✅ #23 Omega/Raquero sin patrón → /images/alquiler-raquero.jpg');
}

run();
