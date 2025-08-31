import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const userSupabase = await createClient();
    const admin = createAdminClient();

    // Check if the current user is authenticated
    const {
      data: { user },
    } = await userSupabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if the current user has admin privileges
    const { data: currentProfile } = await admin
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!currentProfile || currentProfile.role !== 'hq') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await req.json();
    const { email, role } = body;

    if (!email || !role) {
      return NextResponse.json({ error: 'Email and role are required' }, { status: 400 });
    }

    if (!['manager', 'staff', 'hq'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    // Find the user by email
    const { data: targetUser, error: userError } = await admin.auth.admin.listUsers();
    if (userError) {
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }

    const targetUserData = targetUser.users.find(u => u.email === email);
    if (!targetUserData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update the user's role in profiles table
    const { error: updateError } = await admin
      .from('profiles')
      .upsert({
        id: targetUserData.id,
        role: role,
      }, {
        onConflict: 'id'
      });

    if (updateError) {
      return NextResponse.json({ error: 'Failed to update role' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `Role updated to ${role} for ${email}` 
    });

  } catch (error) {
    console.error('Update role error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
