import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { env } from '@/lib/env';

const PROTECTED_PREFIXES = ['/schedule', '/chat', '/onboarding', '/dashboard'];
const MANAGER_ONLY_PREFIXES = ['/schedule/manage'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isManagerOnly = MANAGER_ONLY_PREFIXES.some((p) => pathname.startsWith(p));
  const res = NextResponse.next();
  if (!isProtected) return res;

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = req.nextUrl.clone();
    url.pathname = '/auth/login';
    url.searchParams.set('redirectedFrom', pathname);
    return NextResponse.redirect(url);
  }

  // Redirect managers without store to onboarding
  if (pathname.startsWith('/schedule') || pathname.startsWith('/chat')) {
    const { data: prof } = await supabase
      .from('profiles')
      .select('role, store_id')
      .eq('id', user.id)
      .maybeSingle();
    if (prof && prof.role === 'manager' && !prof.store_id && !pathname.startsWith('/onboarding')) {
      const url = req.nextUrl.clone();
      url.pathname = '/onboarding/store';
      return NextResponse.redirect(url);
    }
  }

  // Manager-only check
  if (isManagerOnly) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || (profile.role !== 'manager' && profile.role !== 'hq')) {
      const url = req.nextUrl.clone();
      url.pathname = '/';
      url.searchParams.set('forbidden', '1');
      return NextResponse.redirect(url);
    }
  }

  return res;
}

export const config = {
  matcher: ['/schedule/:path*', '/chat/:path*', '/onboarding/:path*', '/dashboard/:path*'],
};


