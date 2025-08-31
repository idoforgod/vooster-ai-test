'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { signInWithEmail, signInWithOAuth } from '@/features/auth/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const schema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요.'),
  password: z.string().min(1, '비밀번호를 입력해주세요.'),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const onSubmit = async (values: FormValues) => {
    setError(null);
    const { error } = await signInWithEmail(values);
    if (error) {
      setError(error.message);
      return;
    }
    router.push('/');
    router.refresh();
  };

  const onOAuth = async (provider: 'google' | 'kakao') => {
    await signInWithOAuth(provider);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold">로그인</h1>
          <p className="text-sm text-muted-foreground">계정으로 접속하세요.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                    <Input placeholder="비밀번호" type="password" {...field} />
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

            <Button type="submit" className="w-full bg-[#15C5B3] hover:bg-teal-500">
              로그인
            </Button>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => onOAuth('google')}>
                Google로 로그인
              </Button>
              <Button type="button" variant="secondary" onClick={() => onOAuth('kakao')}>
                Kakao로 로그인
              </Button>
            </div>
          </form>
        </Form>

        <div className="text-sm text-center text-muted-foreground space-y-1">
          <p>
            아직 계정이 없나요?{' '}
            <Link href="/auth/signup" className="underline">
              회원가입
            </Link>
          </p>
          <p>
            비밀번호를 잊으셨나요?{' '}
            <Link href="/auth/forgot-password" className="underline">
              비밀번호 재설정
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}


