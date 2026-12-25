const { createClient } = require('@supabase/supabase-js');
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !serviceRole) {
    console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(url, serviceRole);

async function inspect() {
    console.log('--- EDICIONES CURSO ---');
    const { data: ed, error: edErr } = await supabase.from('ediciones_curso').select('*').limit(1);
    if (edErr) console.error(edErr);
    else console.log(ed[0]);

    console.log('--- CURSOS ---');
    const { data: cur, error: curErr } = await supabase.from('cursos').select('*').limit(1);
    if (curErr) console.error(curErr);
    else console.log(cur[0]);
}

inspect();
