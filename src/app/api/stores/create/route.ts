import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const createStoreSchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().min(5).max(200),
  phone: z.string().min(10).max(15),
  description: z.string().max(500).optional(),
  business_hours: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const userSupabase = await createClient();
    const admin = createAdminClient();

    // 인증 확인
    const {
      data: { user },
    } = await userSupabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 요청 데이터 검증
    const body = await req.json();
    const validatedData = createStoreSchema.parse(body);

    // 사용자 프로필 확인
    const { data: profile } = await admin
      .from('profiles')
      .select('id, role, store_id')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    if (profile.role !== 'manager') {
      return NextResponse.json({ error: 'Only managers can create stores' }, { status: 403 });
    }

    if (profile.store_id) {
      return NextResponse.json({ error: 'User already has a store' }, { status: 400 });
    }

    // 매장 생성
    const { data: store, error: storeError } = await admin
      .from('stores')
      .insert({
        name: validatedData.name,
        address: validatedData.address,
        phone: validatedData.phone,
        description: validatedData.description || null,
        business_hours: validatedData.business_hours || null,
        owner_id: user.id,
      })
      .select()
      .single();

    if (storeError) {
      console.error('Store creation error:', storeError);
      return NextResponse.json(
        { error: 'Failed to create store' },
        { status: 500 }
      );
    }

    // 사용자 프로필에 store_id 업데이트
    const { error: profileError } = await admin
      .from('profiles')
      .update({ store_id: store.id })
      .eq('id', user.id);

    if (profileError) {
      console.error('Profile update error:', profileError);
      // 매장은 생성되었지만 프로필 업데이트 실패 - 매장 삭제
      await admin.from('stores').delete().eq('id', store.id);
      return NextResponse.json(
        { error: 'Failed to update profile' },
        { status: 500 }
      );
    }

    // 기본 채팅 채널 생성
    const { error: channelError } = await admin
      .from('chat_channels')
      .insert([
        {
          name: 'general',
          store_id: store.id,
          description: '일반 채팅',
        },
        {
          name: 'announcements',
          store_id: store.id,
          description: '공지사항',
        },
      ]);

    if (channelError) {
      console.warn('Failed to create default chat channels:', channelError);
      // 채널 생성 실패는 치명적이지 않으므로 로그만 남김
    }

    return NextResponse.json({
      success: true,
      store: {
        id: store.id,
        name: store.name,
        address: store.address,
        phone: store.phone,
      },
    });

  } catch (error) {
    console.error('Store creation API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


