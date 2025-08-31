'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { signUpWithEmail } from '@/features/auth/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSiteUrl } from '@/lib/site-url';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import Link from 'next/link';

const schema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요.'),
  password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다.'),
  store_name: z.string().min(1, '매장명을 입력해주세요.'),
});

type FormValues = z.infer<typeof schema>;

export default function SignUpPage() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', store_name: '' },
  });
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (values: FormValues) => {
    setError(null);
    setSuccess(null);
    const redirectTo = getSiteUrl(`/auth/callback?store_name=${encodeURIComponent(values.store_name)}`);
    const { error } = await signUpWithEmail({ email: values.email, password: values.password }, { redirectTo });
    if (error) {
      setError(error.message);
      return;
    }
    setSuccess('가입 링크를 이메일로 전송했어요. 메일함을 확인해주세요.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold">회원가입</h1>
          <p className="text-sm text-muted-foreground">
            이메일 인증 후 로그인할 수 있어요.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="rounded-md border p-3 text-sm bg-amber-50 border-amber-200 text-amber-900">
              알바생(staff)은 매니저 초대 링크로만 가입할 수 있어요. 일반 회원가입은 매니저로 등록됩니다.
            </div>
            <FormField
              control={form.control}
              name="store_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>매장명</FormLabel>
                  <FormControl>
                    <Input placeholder="예) 워케이지 홍대점" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>이메일</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>비밀번호</FormLabel>
                  <FormControl>
                    <Input placeholder="8자 이상" type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className="text-sm text-green-600" role="status">
                {success}
              </p>
            )}

            <Button type="submit" className="w-full bg-[#FF6B2C] hover:bg-[#e35f27]">
              가입 링크 받기
            </Button>
          </form>
        </Form>

        <p className="text-sm text-center text-muted-foreground">
          이미 계정이 있으신가요?{' '}
          <Link href="/auth/login" className="underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}


