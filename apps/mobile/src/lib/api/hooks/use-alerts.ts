import type { Alert, AlertStatus } from '@spendwise/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../client';

export const dismissAlertRequest = (alertId: string) =>
  api.patch<Alert>(`/analytics/alerts/${encodeURIComponent(alertId)}/status`, {
    status: 'dismissed' as AlertStatus,
  });

export const dismissAllAlertsRequest = () =>
  api.post<{ dismissedCount: number }>('/analytics/alerts/dismiss-all');

export const useAlerts = () => {
  return useQuery<Alert[]>({
    queryKey: ['analytics', 'alerts'],
    queryFn: () => api.get<Alert[]>('/analytics/alerts'),
  });
};

export const useDismissAlert = () => {
  const queryClient = useQueryClient();
  return useMutation<Alert, Error, string>({
    mutationFn: dismissAlertRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['analytics', 'alerts'] });
    },
  });
};

export const useDismissAllAlerts = () => {
  const queryClient = useQueryClient();
  return useMutation<{ dismissedCount: number }, Error, void>({
    mutationFn: dismissAllAlertsRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['analytics', 'alerts'] });
    },
  });
};
