'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useState } from 'react';
import { updatePassword } from '@/features/auth/api';
import { useRouter } from 'next/navigation';

const schema = z
  .object({ password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다.'), confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: '비밀번호가 일치하지 않습니다.', path: ['confirm'] });

type FormValues = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const onSubmit = async (values: FormValues) => {
    setError(null);
    const { error } = await updatePassword(values.password);
    if (error) setError(error.message);
    else {
      router.push('/auth/login');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold">비밀번호 재설정</h1>
          <p className="text-sm text-muted-foreground">새 비밀번호를 입력하세요.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>새 비밀번호</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>비밀번호 확인</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full">변경하기</Button>
          </form>
        </Form>
      </div>
    </div>
  );
}


