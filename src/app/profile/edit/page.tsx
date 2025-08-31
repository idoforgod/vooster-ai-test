'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const Schema = z.object({
  full_name: z.string().max(120).nullable().optional(),
  phone: z.string().max(50).nullable().optional(),
});
type FormValues = z.infer<typeof Schema>;

export default function ProfileEditPage() {
  const { data: profile } = useProfile();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: { full_name: '', phone: '' },
  });

  useEffect(() => {
    if (profile) {
      form.reset({ full_name: profile.full_name ?? '', phone: profile.phone ?? '' });
    }
  }, [profile, form]);

  async function onSubmit(values: FormValues) {
    try {
      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        toast({ title: '오류', description: json.error ?? '저장에 실패했습니다.', variant: 'destructive' });
        return;
      }
      toast({ title: '저장됨', description: '프로필이 업데이트되었습니다.' });
      router.back();
    } catch {
      toast({ title: '네트워크 오류', description: '잠시 후 다시 시도해주세요.', variant: 'destructive' });
    }
  }

  return (
    <div className="mx-auto max-w-md p-4">
      <Card>
        <CardHeader>
          <CardTitle>프로필 수정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm mb-2">이름</label>
            <Input {...form.register('full_name')} placeholder="홍길동" />
          </div>
          <div>
            <label className="block text-sm mb-2">전화번호</label>
            <Input {...form.register('phone')} placeholder="010-0000-0000" />
          </div>
          <Button className="w-full" onClick={form.handleSubmit(onSubmit)}>저장</Button>
        </CardContent>
      </Card>
    </div>
  );
}


