'use client';

import { useAuth } from '@/features/auth/auth-context';
import LogoutButton from '@/features/auth/components/LogoutButton';
import { useProfile } from '@/features/auth/hooks/useProfile';

export default function AuthStatus() {
  const { user, isLoading } = useAuth();
  const { data: profile } = useProfile();
  if (isLoading) return null;
  if (!user) return <p className="text-sm text-muted-foreground">로그인이 필요합니다.</p>;
  return (
    <div className="flex items-center gap-3">
      <p className="text-sm">{user.email} {profile?.role ? `· ${profile.role}` : ''}</p>
      <LogoutButton />
    </div>
  );
}


