
const { createClient } = require('@supabase/supabase-js');

async function run() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseServiceRoleKey) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    console.log('Synchronizing all rental images with local assets...');

    const updates = [
        { slug: 'alquiler-j80', imagen_url: '/images/home-fleet-preview.jpg' },
        { slug: 'alquiler-paddlesurf', imagen_url: '/images/rental-category-paddle.jpg' },
        { slug: 'alquiler-windsurf', imagen_url: '/images/rental-category-windsurf.jpg' },
        { slug: 'alquiler-kayak-1', imagen_url: '/images/rental-category-kayak.jpg' },
        { slug: 'alquiler-kayak-2', imagen_url: '/images/rental-category-kayak.jpg' },
        { slug: 'alquiler-piragua-1', imagen_url: '/images/rental-category-kayak.jpg' },
        { slug: 'alquiler-piragua-2', imagen_url: '/images/rental-category-kayak.jpg' },
        { slug: 'alquiler-optimist', imagen_url: '/images/courses/CursodeVelaLigera.png' },
        { slug: 'alquiler-laser', imagen_url: '/images/courses/PerfeccionamientoVela.png' },
        { slug: 'alquiler-raquero', imagen_url: '/images/courses/CursodeVelaLigera.png' },
    ];

    for (const update of updates) {
        const { error } = await supabase
            .from('servicios_alquiler')
            .update({ imagen_url: update.imagen_url })
            .eq('slug', update.slug);

        if (error) {
            console.error(`Error updating ${update.slug}:`, error);
        } else {
            console.log(`Updated ${update.slug} to ${update.imagen_url}`);
        }
    }
}

run();
