import type { Alert } from '@spendwise/shared';
import { useQuery } from '@tanstack/react-query';

import { api } from '../client';

export const useAlerts = () => {
  return useQuery<Alert[]>({
    queryKey: ['analytics', 'alerts'],
    queryFn: () => api.get<Alert[]>('/analytics/alerts'),
  });
};
