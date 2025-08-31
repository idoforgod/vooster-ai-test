import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/auth/auth-context';

export type Profile = {
  id: string;
  full_name: string | null;
  phone?: string | null;
  store_id: string | null;
  role: 'manager' | 'staff' | 'hq';
};

export function useProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['profile', user?.id],
    enabled: !!user?.id,
    queryFn: async (): Promise<Profile | null> => {
      if (!user?.id) return null;
      const supabase = createClient();
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, store_id, role')
        .eq('id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
    retry: 3,
    retryDelay: 1000,
    staleTime: 30000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}


