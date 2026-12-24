const { createClient } = require('@supabase/supabase-js');
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xbledhifomblirxurtyv.supabase.co';
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceRole) {
  throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
}

const supabase = createClient(url, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Using supabase client with admin permissions
const adminSupabase = createClient(url, serviceRole, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function run() {
    const adminPassword = process.env.ADMIN_NEW_PASSWORD;
    const instructorPassword = process.env.INSTRUCTOR_NEW_PASSWORD;
    if (!adminPassword || !instructorPassword) {
        throw new Error('Missing required environment variables: ADMIN_NEW_PASSWORD and INSTRUCTOR_NEW_PASSWORD');
    }
    console.log('Updating password for admin getxobelaeskola@gmail.com...');
    const { data: user, error: err } = await adminSupabase.auth.admin.updateUserById(
        '4eed0feb-eaf2-411f-a049-db895f39369e',
        { password: adminPassword }
    );
    if (err) {
        console.error('Error updating admin:', err);
    } else {
        console.log('Admin password updated successfully');
    }

    console.log('Updating password for instructor mattcarleigh347@gmail.com...');
    const { data: user2, error: err2 } = await adminSupabase.auth.admin.updateUserById(
        '82c11fa3-d851-4171-ac41-3dd13f574d3e',
        { password: instructorPassword }
    );
    if (err2) {
        console.error('Error updating instructor:', err2);
    } else {
        console.log('Instructor password updated successfully');
    }
}

run();
