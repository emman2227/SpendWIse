import type { Forecast, Insight } from '@spendwise/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useInsightChatStore } from '../../../store/insight-chat-store';
import { api } from '../client';

export interface GenerateAnalyticsResponse {
  insights: Insight[];
  forecast: Forecast;
}

export interface DeepDiveResponse {
  answer: string;
  suggestedFollowUps: string[];
}

export const getInsightDetailsRequest = (insightId: string) =>
  api.get<Insight | null>(`/analytics/insights/${encodeURIComponent(insightId)}`);

export const generateAnalyticsRequest = () =>
  api.post<GenerateAnalyticsResponse>('/analytics/generate');

export const deepDiveInsightRequest = (insightId: string, question: string) =>
  api.post<DeepDiveResponse>(`/analytics/insights/${encodeURIComponent(insightId)}/deep-dive`, {
    question,
  });

export const useInsightDetails = (insightId?: string) => {
  return useQuery<Insight | null>({
    queryKey: ['analytics', 'insights', insightId],
    queryFn: () => getInsightDetailsRequest(insightId ?? ''),
    enabled: Boolean(insightId),
  });
};

export const useGenerateAnalytics = () => {
  const queryClient = useQueryClient();
  return useMutation<GenerateAnalyticsResponse, Error, void>({
    mutationFn: generateAnalyticsRequest,
    onSuccess: async (data) => {
      const activeIds = (data?.insights ?? []).map((insight) => insight.id);
      useInsightChatStore.getState().pruneThreads(activeIds);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['analytics', 'dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['analytics', 'insights'] }),
      ]);
    },
  });
};

export const useDeepDiveInsight = (insightId: string) => {
  return useMutation<DeepDiveResponse, Error, string>({
    mutationFn: (question) => deepDiveInsightRequest(insightId, question),
  });
};
