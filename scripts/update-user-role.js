// Script to update user role to admin
// Run this script to update ysfuture@gmail.com to admin role

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables manually
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

envContent.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) {
    envVars[key.trim()] = value.trim();
  }
});

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = envVars.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function updateUserRole() {
  try {
    console.log('Updating user role for ysfuture@gmail.com...');

    // First, find the user by email
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();
    
    if (userError) {
      console.error('Error fetching users:', userError);
      return;
    }

    const targetUser = users.users.find(user => user.email === 'ysfuture@gmail.com');
    
    if (!targetUser) {
      console.error('User ysfuture@gmail.com not found');
      return;
    }

    console.log('Found user:', targetUser.email, 'ID:', targetUser.id);

    // Update the profile role to 'hq' (admin)
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: targetUser.id,
        role: 'hq',
      }, {
        onConflict: 'id'
      });

    if (error) {
      console.error('Error updating profile:', error);
      return;
    }

    console.log('Successfully updated role to hq for ysfuture@gmail.com');
    
    // Verify the update
    const { data: profile, error: verifyError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetUser.id)
      .single();

    if (verifyError) {
      console.error('Error verifying update:', verifyError);
      return;
    }

    console.log('Verification - Profile:', profile);

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

updateUserRole();
