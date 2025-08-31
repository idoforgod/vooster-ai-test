import { useQuery } from '@tanstack/react-query';
import type { Activity } from '@/app/api/dashboard/activities/route';

export function useActivities() {
  return useQuery({
    queryKey: ['dashboard-activities'],
    queryFn: async (): Promise<Activity[]> => {
      const response = await fetch('/api/dashboard/activities');
      if (!response.ok) {
        throw new Error('Failed to fetch activities');
      }
      return response.json();
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // 1 minute
  });
}
