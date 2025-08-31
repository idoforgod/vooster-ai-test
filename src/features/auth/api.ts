'use client';

import { createClient } from '@/lib/supabase/client';
import { getSiteUrl } from '@/lib/site-url';

export async function signUpWithEmail(
  params: { email: string; password: string },
  opts?: { redirectTo?: string }
) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      emailRedirectTo: opts?.redirectTo ?? getSiteUrl('/auth/callback'),
    },
  });
  return { data, error };
}

export async function signInWithEmail(params: { email: string; password: string }) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: params.email,
    password: params.password,
  });
  return { data, error };
}

export async function signInWithOAuth(provider: 'google' | 'kakao') {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: getSiteUrl('/auth/callback'),
      skipBrowserRedirect: false,
    },
  });
  return { data, error };
}

export async function signOut() {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function sendPasswordResetEmail(email: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: getSiteUrl('/auth/reset'),
  });
  return { data, error };
}

export async function updatePassword(newPassword: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.updateUser({ password: newPassword });
  return { data, error };
}


