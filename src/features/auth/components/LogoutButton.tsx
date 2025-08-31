'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { signOut } from '@/features/auth/api';

export default function LogoutButton() {
  const router = useRouter();
  const handleLogout = async () => {
    const { error } = await signOut();
    if (!error) router.refresh();
  };
  return (
    <Button variant="secondary" onClick={handleLogout} className="rounded-full">
      로그아웃
    </Button>
  );
}


