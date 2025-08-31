import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export type Activity = {
  id: string;
  type: 'shift_request' | 'shift_approved' | 'shift_rejected' | 'material_uploaded' | 'message_sent';
  title: string;
  description: string;
  timestamp: string;
  user_name?: string;
};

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

    const activities: Activity[] = [];

    // Get recent shift requests
    const { data: shiftRequests } = await admin
      .from('shift_requests')
      .select(`
        id,
        status,
        created_at,
        profiles!shift_requests_requester_id_fkey(full_name)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(5);

    if (shiftRequests) {
      shiftRequests.forEach((request) => {
        activities.push({
          id: request.id,
          type: 'shift_request',
          title: `${request.profiles?.full_name || '알 수 없는 사용자'}님이 교대 요청을 제출했습니다`,
          description: '새로운 교대 요청이 대기 중입니다',
          timestamp: request.created_at,
          user_name: request.profiles?.full_name,
        });
      });
    }

    // Get recent training materials
    const { data: materials } = await admin
      .from('training_materials')
      .select('id, title, created_at')
      .order('created_at', { ascending: false })
      .limit(3);

    if (materials) {
      materials.forEach((material) => {
        activities.push({
          id: material.id,
          type: 'material_uploaded',
          title: '새로운 교육 자료가 업로드되었습니다',
          description: material.title,
          timestamp: material.created_at,
        });
      });
    }

    // Get recent chat messages (simplified)
    const { data: messages } = await admin
      .from('chat_messages')
      .select(`
        id,
        content,
        created_at,
        profiles!chat_messages_sender_id_fkey(full_name)
      `)
      .neq('sender_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3);

    if (messages) {
      messages.forEach((message) => {
        activities.push({
          id: message.id,
          type: 'message_sent',
          title: `${message.profiles?.full_name || '알 수 없는 사용자'}님이 메시지를 보냈습니다`,
          description: message.content.substring(0, 50) + (message.content.length > 50 ? '...' : ''),
          timestamp: message.created_at,
          user_name: message.profiles?.full_name,
        });
      });
    }

    // Sort by timestamp and return top 10
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    return NextResponse.json(activities.slice(0, 10));
  } catch (error) {
    console.error('Dashboard activities error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch activities' },
      { status: 500 }
    );
  }
}
