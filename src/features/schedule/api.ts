'use client';

import { createClient } from '@/lib/supabase/client';
import type { Shift } from './types';

export async function listShifts(params: {
  storeId?: string;
  userId?: string;
  from?: string;
  to?: string;
}): Promise<{ data: Shift[]; error: any }> {
  const supabase = createClient();
  
  let query = supabase
    .from('shifts')
    .select('id, store_id, user_id, start_time, end_time, status, created_at, updated_at');
  
  if (params.storeId) {
    query = query.eq('store_id', params.storeId);
  }
  
  if (params.userId) {
    query = query.eq('user_id', params.userId);
  }
  
  if (params.from) {
    query = query.gte('start_time', params.from);
  }
  
  if (params.to) {
    query = query.lte('end_time', params.to);
  }
  
  const { data, error } = await query.order('start_time', { ascending: true });
  
  return {
    data: data as Shift[] || [],
    error
  };
}

export async function fetchShiftsForMonth(params: {
  storeId?: string;
  userId?: string;
  year: number;
  month: number;
}): Promise<{ data: Shift[]; error: any }> {
  const { start, end } = getMonthRange(params.year, params.month);
  
  return listShifts({
    storeId: params.storeId,
    userId: params.userId,
    from: start.toISOString(),
    to: end.toISOString(),
  });
}

function getMonthRange(year: number, month: number) {
  const start = new Date(year, month, 1, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 23, 59, 59);
  return { start, end };
}

export function subscribeShifts(
  onInsert: (shift: Shift) => void,
  onUpdate: (shift: Shift) => void,
  onDelete: (shift: Shift) => void
) {
  const supabase = createClient();
  
  const subscription = supabase
    .channel('shifts')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'shifts',
      },
      (payload) => {
        if (payload.eventType === 'INSERT') {
          onInsert(payload.new as Shift);
        } else if (payload.eventType === 'UPDATE') {
          onUpdate(payload.new as Shift);
        } else if (payload.eventType === 'DELETE') {
          onDelete(payload.old as Shift);
        }
      }
    )
    .subscribe();
  
  return () => {
    supabase.removeChannel(subscription);
  };
}


