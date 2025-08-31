'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { signUpWithEmail } from '@/features/auth/api';
import { getSiteUrl } from '@/lib/site-url';

export default function InviteConsumePage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = useMemo(() => params.get('token') || '', [params]);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    async function verify() {
      setError(null);
      if (!token) return;
      const res = await fetch('/api/invitations/verify', { method: 'POST', body: JSON.stringify({ token }) });
      const json = await res.json();
      if (!res.ok) {
        const reason = json?.error || 'invalid';
        setError(reason === 'expired' ? '초대가 만료되었습니다.' : reason === 'used' ? '이미 사용된 초대입니다.' : '유효하지 않은 초대입니다.');
        return;
      }
      setEmail(json.email);
      setInfo('초대가 확인되었습니다. 비밀번호를 설정해주세요.');
    }
    verify();
  }, [token]);

  const onSubmit = async () => {
    setError(null);
    setInfo(null);
    if (!token || !email || !password) return;
    const redirectTo = getSiteUrl(`/auth/callback?invite=${encodeURIComponent(token)}`);
    const { error } = await signUpWithEmail({ email, password }, { redirectTo });
    if (error) {
      setError(error.message);
      return;
    }
    // After signup completes via email link, the auth callback will finalize
    setInfo('가입 링크를 이메일로 전송했어요. 메일함을 확인한 후 계속 진행됩니다.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold">초대로 가입</h1>
          <p className="text-sm text-muted-foreground">매니저가 초대한 이메일로 가입을 완료하세요.</p>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {info && <p className="text-sm text-green-600">{info}</p>}
        <div className="space-y-3">
          <Input value={email} readOnly placeholder="이메일" />
          <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="비밀번호" />
          <Button onClick={onSubmit} className="w-full">가입 메일 받기</Button>
        </div>
      </div>
    </div>
  );
}


