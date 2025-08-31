'use client';

import { createClient } from '@/lib/supabase/client';

export type ChatChannel = { id: string; name: string; store_id: string | null };
export type ChatMessage = {
  id: string;
  channel_id: string;
  sender_id: string;
  content: string;
  is_system_message: boolean;
  created_at: string;
};

export async function listChannels() {
  const supabase = createClient();
  const { data, error } = await supabase.from('chat_channels').select('id,name,store_id').order('name');
  return { data: (data as ChatChannel[]) ?? [], error };
}

export async function createChannel(payload: { name: string; store_id?: string | null }) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('chat_channels')
    .insert({ name: payload.name, store_id: payload.store_id ?? null })
    .select('id,name,store_id')
    .single();
  return { data: (data as ChatChannel) ?? null, error };
}

export async function listMessages(channelId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('chat_messages')
    .select('id,channel_id,sender_id,content,is_system_message,created_at')
    .eq('channel_id', channelId)
    .order('created_at', { ascending: true });
  return { data: (data as ChatMessage[]) ?? [], error };
}

export async function sendMessage(channelId: string, content: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ channel_id: channelId, content })
    .select('id,channel_id,sender_id,content,is_system_message,created_at')
    .single();
  return { data: (data as ChatMessage) ?? null, error };
}

export function subscribeMessages(channelId: string, onInsert: (msg: ChatMessage) => void) {
  const supabase = createClient();
  const channel = supabase
    .channel(`chat:${channelId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `channel_id=eq.${channelId}` }, (payload) => {
      onInsert(payload.new as ChatMessage);
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}



