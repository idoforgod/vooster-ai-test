import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { createHash } from 'crypto';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function POST(req: NextRequest) {
  const userSupabase = await createClient();
  const admin = createAdminClient();
  const body = await req.json();
  const inviteToken: string | undefined = body.invite_token;
  const storeName: string | undefined = body.store_name;

  const {
    data: { user },
  } = await userSupabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Fetch user email from auth
  const userEmail = (user.email || '').trim().toLowerCase();

  if (inviteToken) {
    // Staff signup path
    const tokenHash = hashToken(inviteToken);
    const { data: inv } = await admin
      .from('invitations')
      .select('id, email, store_id, role, expires_at, used_at, status')
      .eq('token_hash', tokenHash)
      .maybeSingle();

    if (!inv) return NextResponse.json({ error: 'invalid' }, { status: 404 });
    if (inv.used_at || inv.status === 'used') return NextResponse.json({ error: 'used' }, { status: 410 });
    if (new Date(inv.expires_at).getTime() < Date.now()) return NextResponse.json({ error: 'expired' }, { status: 410 });
    if (inv.email.trim().toLowerCase() !== userEmail)
      return NextResponse.json({ error: 'email_mismatch' }, { status: 400 });

    // Insert profile as staff and consume invitation
    const { error: profErr } = await admin.from('profiles').upsert({
      id: user.id,
      role: 'staff',
      store_id: inv.store_id,
    }, { onConflict: 'id' });
    if (profErr) return NextResponse.json({ error: profErr.message }, { status: 400 });

    await admin.from('invitations').update({ status: 'used', used_at: new Date().toISOString() }).eq('id', inv.id);
    return NextResponse.json({ ok: true, role: 'staff', store_id: inv.store_id });
  }

  // Manager signup path (atomic via RPC)
  const { error: profErr } = await admin.from('profiles').upsert(
    { id: user.id, role: 'manager' },
    { onConflict: 'id' }
  );
  if (profErr) return NextResponse.json({ error: profErr.message }, { status: 400 });

  const payload = { p_user_id: user.id, p_store_name: (storeName || '').trim() || null } as const;
  const { error: rpcErr, data: storeId } = await admin.rpc('fn_finalize_signup', payload);
  if (rpcErr) {
    const code = (rpcErr as any).code as string | undefined;
    const map: Record<string, { status: number; message: string }> = {
      P0002: { status: 400, message: '인증 사용자 정보를 찾을 수 없습니다.' },
      P0003: { status: 400, message: '프로필 정보를 찾을 수 없습니다.' },
      P0004: { status: 403, message: '해당 작업을 수행할 권한이 없습니다.' },
      '23505': { status: 409, message: '중복 데이터가 감지되었습니다.' },
    };
    const mapped = (code && map[code]) || { status: 400, message: '회원가입 마무리 작업에 실패했습니다. 잠시 후 다시 시도해주세요.' };
    return NextResponse.json({ error: mapped.message, code: 'SIGNUP_FINALIZE_FAILED' }, { status: mapped.status });
  }

  return NextResponse.json({ ok: true, role: 'manager', store_id: storeId ?? null });
}


