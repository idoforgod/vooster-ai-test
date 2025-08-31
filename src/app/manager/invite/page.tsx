'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

async function listStores() {
  const supabase = createClient();
  const { data, error } = await supabase.from('stores').select('id,name').order('created_at', { ascending: false });
  if (error) throw error;
  return data as { id: string; name: string }[];
}

async function listInvitations() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('invitations')
    .select('id,email,status,created_at,store_id')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as { id: string; email: string; status: string; created_at: string; store_id: string }[];
}

export default function ManagerInvitePage() {
  const qc = useQueryClient();
  const { data: stores = [] } = useQuery({ queryKey: ['stores'], queryFn: listStores });
  const { data: invites = [] } = useQuery({ queryKey: ['invitations'], queryFn: listInvitations });
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [storeId, setStoreId] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createStore = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/stores/create', { method: 'POST', body: JSON.stringify({ name: storeName }) });
      if (!res.ok) throw new Error((await res.json()).error || 'failed');
    },
    onSuccess: () => {
      setStoreName('');
      qc.invalidateQueries({ queryKey: ['stores'] });
    },
  });

  const createInvite = useMutation({
    mutationFn: async () => {
      setLink(null);
      setError(null);
      const res = await fetch('/api/invitations/create', { method: 'POST', body: JSON.stringify({ email, store_id: storeId }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'failed');
      setLink(json.link);
    },
    onSuccess: () => {
      setEmail('');
      qc.invalidateQueries({ queryKey: ['invitations'] });
    },
    onError: (e: any) => setError(String(e?.message || e)),
  });

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <h1 className="text-xl font-semibold">알바생 초대</h1>

      <div className="rounded-md border p-4 space-y-3">
        <h2 className="font-medium">매장 생성</h2>
        <div className="flex gap-2">
          <Input placeholder="매장 이름" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
          <Button disabled={!storeName || createStore.isPending} onClick={() => createStore.mutate()}>생성</Button>
        </div>
      </div>

      <div className="rounded-md border p-4 space-y-3">
        <h2 className="font-medium">초대 보내기</h2>
        <div className="grid grid-cols-1 gap-2">
          <Input placeholder="알바생 이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Select onValueChange={setStoreId} value={storeId}>
            <SelectTrigger>
              <SelectValue placeholder="매장 선택" />
            </SelectTrigger>
            <SelectContent>
              {stores.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button disabled={!email || !storeId || createInvite.isPending} onClick={() => createInvite.mutate()}>초대 링크 생성</Button>
          {link && (
            <div className="text-sm">
              링크: <a href={link} className="underline break-all">{link}</a>
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      </div>

      <div className="rounded-md border p-4 space-y-2">
        <h2 className="font-medium">초대 내역</h2>
        <div className="space-y-1 text-sm">
          {invites.map((i) => (
            <div key={i.id} className="flex items-center justify-between border-b py-2">
              <span>{i.email}</span>
              <span className="text-muted-foreground">{i.status}</span>
            </div>
          ))}
          {invites.length === 0 && <p className="text-muted-foreground">초대 내역이 없습니다.</p>}
        </div>
      </div>
    </div>
  );
}


