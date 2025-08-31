'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createShift } from '@/features/schedule/api';
import { useAuth } from '@/features/auth/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ScheduleManagePage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [storeId, setStoreId] = useState('');

  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: () =>
      createShift({
        user_id: user?.id || '',
        store_id: storeId || null,
        start_time: start,
        end_time: end,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['shifts'] });
      setStart('');
      setEnd('');
    },
  });

  const onCreate = async () => {
    if (!user?.id || !start || !end) return;
    await mutateAsync();
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">스케줄 관리</h1>
      <div className="rounded-md border p-3 text-sm bg-amber-50 border-amber-200 text-amber-900">
        매장 초대: 곧 이 화면에서 알바생 이메일을 입력해 초대할 수 있어요.
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <Input placeholder="시작(ISO)" value={start} onChange={(e) => setStart(e.target.value)} />
        <Input placeholder="종료(ISO)" value={end} onChange={(e) => setEnd(e.target.value)} />
        <Input placeholder="Store ID (optional)" value={storeId} onChange={(e) => setStoreId(e.target.value)} />
        <Button onClick={onCreate} disabled={isPending}>추가</Button>
      </div>
      {error && <p className="text-sm text-destructive">{String((error as any)?.message || error)}</p>}
      <p className="text-sm text-muted-foreground">관리자/HQ 전용 페이지입니다.</p>
    </div>
  );
}



