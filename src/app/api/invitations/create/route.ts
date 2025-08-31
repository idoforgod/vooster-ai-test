import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { randomUUID, createHash } from 'crypto';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const admin = createAdminClient();
  const body = await req.json();
  const emailRaw: string = String(body.email || '').trim().toLowerCase();
  const storeId: string = String(body.store_id || '');
  const days = Number(body.expires_in_days ?? 7);

  if (!emailRaw || !storeId) {
    return NextResponse.json({ error: 'email and store_id are required' }, { status: 400 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Verify the requester owns/manages the store (owner_id matches)
  const { data: store } = await admin.from('stores').select('id,owner_id').eq('id', storeId).maybeSingle();
  if (!store || store.owner_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const token = randomUUID();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  const { error: insErr } = await admin.from('invitations').insert({
    email: emailRaw,
    store_id: storeId,
    role: 'staff',
    token_hash: tokenHash,
    expires_at: expiresAt,
    created_by: user.id,
  });
  if (insErr) return NextResponse.json({ error: insErr.message }, { status: 400 });

  // TODO: send email via Resend/Supabase SMTP. For now, return a link payload.
  const link = new URL('/invite', req.nextUrl.origin);
  link.searchParams.set('token', token);

  return NextResponse.json({ ok: true, link: String(link) });
}


