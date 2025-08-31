'use client';

import Link from 'next/link';

export default function VerifyPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6 text-center">
        <h1 className="text-2xl font-semibold">이메일 인증 안내</h1>
        <p className="text-sm text-muted-foreground">
          이메일 인증이 완료되었어요. 이제 로그인할 수 있어요.
        </p>
        <div className="pt-2">
          <Link href="/auth/login" className="underline">
            로그인으로 이동
          </Link>
        </div>
      </div>
    </div>
  );
}


