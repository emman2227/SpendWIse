import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../client';
import { invalidateFinanceQueries } from './query-invalidation';

export interface BudgetSummaryItem {
  id: string;
  categoryId: string;
  categoryName?: string;
  limitAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentage: number;
}

export interface BudgetSummaryResponse {
  totalBudget: number;
  totalSpent: number;
  remaining: number;
  percentage: number;
  budgets: BudgetSummaryItem[];
}

export interface UpsertBudgetPayload {
  categoryId: string;
  limitAmount: number;
  month: number;
  year: number;
}

export const useBudgetsSummary = (month?: number, year?: number) => {
  const queryParams = new URLSearchParams();
  if (month !== undefined) queryParams.set('month', String(month));
  if (year !== undefined) queryParams.set('year', String(year));

  const queryString = queryParams.toString();
  const path = `/budgets/summary${queryString ? `?${queryString}` : ''}`;

  return useQuery<BudgetSummaryResponse>({
    queryKey: ['budgets', 'summary', month, year],
    queryFn: () => api.get<BudgetSummaryResponse>(path),
  });
};

export const useUpsertBudget = () => {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, UpsertBudgetPayload>({
    mutationFn: (payload) => api.post('/budgets', payload),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
    },
  });
};

export const useDeleteBudget = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (budgetId) => api.delete<void>(`/budgets/${budgetId}`),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
    },
  });
};
