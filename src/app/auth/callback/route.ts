import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { env } from '@/lib/env';
import { createAdminClient } from '@/lib/supabase/admin';
import { createHash } from 'crypto';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const type = url.searchParams.get('type');
  const code = url.searchParams.get('code');

  const dest = type === 'recovery' ? '/auth/reset' : type === 'signup' ? '/auth/verify' : '/';
  const res = NextResponse.redirect(new URL(dest, req.url));

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    }
  );

  if (code) {
    await supabase.auth.exchangeCodeForSession(req);
    // Inline finalize: assign role based on presence of invite token
    const admin = createAdminClient();
    const invite = url.searchParams.get('invite');
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const userEmail = (user.email || '').trim().toLowerCase();
      if (invite) {
        const tokenHash = hashToken(invite);
        const { data: inv } = await admin
          .from('invitations')
          .select('id,email,store_id,expires_at,used_at,status')
          .eq('token_hash', tokenHash)
          .maybeSingle();
        if (inv && !inv.used_at && inv.status !== 'used' && new Date(inv.expires_at).getTime() >= Date.now() && (inv.email || '').trim().toLowerCase() === userEmail) {
          await admin.from('profiles').upsert({ id: user.id, role: 'staff', store_id: inv.store_id }, { onConflict: 'id' });
          await admin.from('invitations').update({ status: 'used', used_at: new Date().toISOString() }).eq('id', inv.id);
        }
      } else {
        await admin.from('profiles').upsert({ id: user.id, role: 'manager' }, { onConflict: 'id' });
        const storeName = url.searchParams.get('store_name');
        const { error: rpcErr } = await admin.rpc('fn_finalize_signup', { p_user_id: user.id, p_store_name: (storeName || '').trim() || null });
        if (rpcErr) {
          res.headers.set('x-finalize-error', rpcErr.message);
        }
      }
    }
  }

  return res;
}


