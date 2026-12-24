const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceRole) {
    console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(url, serviceRole);

const updates = [
    { id: 'a02c05ce-103a-4bf5-a1b6-0e87608d09b4', imagen_url: '/images/kayak-1-person.webp', name: 'Piragua (1 Persona)' },
    { id: '22dba463-410b-45f4-861b-d41e8a5ccb91', imagen_url: '/images/kayak-1-person.webp', name: 'Kayak (1 Persona)' },
    { id: 'f396460a-2058-401e-a429-8c579a8915f6', imagen_url: '/images/paddle-surf.webp', name: 'Paddle Surf' },
    { id: '40b84701-8dc8-41b7-afba-a68c4cc666d5', imagen_url: '/images/kayak-1-person.webp', name: 'Piragua (2 Personas)' },
    { id: '15828cc3-1250-4fd2-b25c-6ff68fd87842', imagen_url: '/images/kayak-1-person.webp', name: 'Kayak (2 Personas)' },
    { id: '7e63962c-1833-4ff7-93d9-919ada3fcc2c', imagen_url: '/images/rental-optimist.webp', name: 'Optimist' },
];

async function run() {
    console.log('\n=== FIXING home-hero images ===\n');
    for (const item of updates) {
        const { error } = await supabase
            .from('servicios_alquiler')
            .update({ imagen_url: item.imagen_url })
            .eq('id', item.id);
        if (error) console.error(`❌ ${item.name}: ${error.message}`);
        else console.log(`✅ ${item.name} → ${item.imagen_url}`);
    }
    console.log('\nDone!');
}

run();
