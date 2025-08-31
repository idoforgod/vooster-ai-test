'use client';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';
import { createClient } from '@/lib/supabase/client';
import { useState } from 'react';

export default function NotificationSettingsPage() {
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const subscribe = async () => {
    setError(null);
    setOk(null);
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        setError('브라우저가 푸시를 지원하지 않습니다.');
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
        ? urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY)
        : undefined;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKey });
      const supabase = createClient();
      const raw = JSON.parse(JSON.stringify(sub));
      const endpoint: string = raw.endpoint;
      const p256dh: string = raw.keys.p256dh;
      const auth: string = raw.keys.auth;
      const { error } = await supabase
        .from('push_subscriptions')
        .insert({ user_id: user?.id || '', endpoint, p256dh, auth });
      if (error) throw error;
      setOk('푸시 구독이 설정되었습니다.');
    } catch (e: any) {
      setError(String(e?.message || e));
    }
  };

  function urlBase64ToUint8Array(base64String?: string) {
    if (!base64String) return undefined as any;
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">알림 설정</h1>
      <Button onClick={subscribe}>푸시 알림 구독</Button>
      {ok && <p className="text-sm text-green-600">{ok}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}


