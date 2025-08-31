import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  try {
    const userSupabase = await createClient();
    const admin = createAdminClient();

    const {
      data: { user },
    } = await userSupabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Get user profile
    const { data: profile } = await admin
      .from('profiles')
      .select('role, store_id')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const stats = {
      todayShifts: 0,
      pendingRequests: 0,
      totalStaff: 0,
      unreadMessages: 0,
    };

    // Get today's shifts count based on role
    try {
      if (profile.role === 'manager' && profile.store_id) {
        const { count: todayShifts } = await admin
          .from('shifts')
          .select('*', { count: 'exact', head: true })
          .eq('store_id', profile.store_id)
          .gte('start_time', startOfDay.toISOString())
          .lt('start_time', endOfDay.toISOString());

        stats.todayShifts = todayShifts || 0;
      } else if (profile.role === 'hq') {
        const { count: todayShifts } = await admin
          .from('shifts')
          .select('*', { count: 'exact', head: true })
          .gte('start_time', startOfDay.toISOString())
          .lt('start_time', endOfDay.toISOString());

        stats.todayShifts = todayShifts || 0;
      } else {
        // Staff can only see their own shifts
        const { count: todayShifts } = await admin
          .from('shifts')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .gte('start_time', startOfDay.toISOString())
          .lt('start_time', endOfDay.toISOString());

        stats.todayShifts = todayShifts || 0;
      }
    } catch (error) {
      console.warn('Failed to fetch today shifts count:', error);
      stats.todayShifts = 0;
    }

    // Get pending shift requests count
    try {
      if (profile.role === 'manager' && profile.store_id) {
        // For managers, get requests for their store's shifts
        const { data: storeShifts } = await admin
          .from('shifts')
          .select('id')
          .eq('store_id', profile.store_id);

        if (storeShifts && storeShifts.length > 0) {
          const shiftIds = storeShifts.map(shift => shift.id);
          const { count: pendingRequests } = await admin
            .from('shift_requests')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'pending')
            .in('original_shift_id', shiftIds);

          stats.pendingRequests = pendingRequests || 0;
        }
      } else if (profile.role === 'hq') {
        // HQ can see all pending requests
        const { count: pendingRequests } = await admin
          .from('shift_requests')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending');

        stats.pendingRequests = pendingRequests || 0;
      }
      // Staff don't see pending requests count
    } catch (error) {
      console.warn('Failed to fetch pending requests count:', error);
      stats.pendingRequests = 0;
    }

    // Get total staff count
    try {
      if (profile.role === 'manager' && profile.store_id) {
        const { count: totalStaff } = await admin
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('store_id', profile.store_id)
          .eq('role', 'staff');

        stats.totalStaff = totalStaff || 0;
      } else if (profile.role === 'hq') {
        const { count: totalStaff } = await admin
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('role', 'staff');

        stats.totalStaff = totalStaff || 0;
      }
      // Staff don't see total staff count
    } catch (error) {
      console.warn('Failed to fetch total staff count:', error);
      stats.totalStaff = 0;
    }

    // Get unread messages count (simplified)
    try {
      const { count: unreadMessages } = await admin
        .from('chat_messages')
        .select('*', { count: 'exact', head: true })
        .neq('sender_id', user.id)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

      stats.unreadMessages = unreadMessages || 0;
    } catch (error) {
      console.warn('Failed to fetch unread messages count:', error);
      stats.unreadMessages = 0;
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
