'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createChannel, listChannels } from '@/features/chat/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useState } from 'react';

export default function ChatChannelsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['chat:channels'], queryFn: () => listChannels() });
  const channels = data?.data ?? [];
  const [name, setName] = useState('');

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => createChannel({ name }),
    onSuccess: () => {
      setName('');
      qc.invalidateQueries({ queryKey: ['chat:channels'] });
    },
  });

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">채팅 채널</h1>
      <div className="flex gap-2">
        <Input placeholder="#channel-name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button onClick={() => mutateAsync()} disabled={!name || isPending}>생성</Button>
      </div>
      <div className="space-y-2">
        {channels.map((c) => (
          <Link key={c.id} href={`/chat/channels/${c.id}`} className="block rounded-md border p-3 bg-white">
            #{c.name}
          </Link>
        ))}
        {channels.length === 0 && <p className="text-sm text-muted-foreground">채널이 없습니다.</p>}
      </div>
    </div>
  );
}



