import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createHash } from 'crypto';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function POST(req: NextRequest) {
  const admin = createAdminClient();
  const body = await req.json();
  const token = String(body.token || '');
  if (!token) return NextResponse.json({ error: 'token required' }, { status: 400 });
  const tokenHash = hashToken(token);

  const { data: inv, error } = await admin
    .from('invitations')
    .select('email, store_id, role, expires_at, used_at, status')
    .eq('token_hash', tokenHash)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!inv) return NextResponse.json({ error: 'invalid' }, { status: 404 });
  if (inv.used_at || inv.status === 'used') return NextResponse.json({ error: 'used' }, { status: 410 });
  if (new Date(inv.expires_at).getTime() < Date.now()) return NextResponse.json({ error: 'expired' }, { status: 410 });

  return NextResponse.json({ ok: true, email: inv.email, store_id: inv.store_id, role: inv.role, expires_at: inv.expires_at });
}


