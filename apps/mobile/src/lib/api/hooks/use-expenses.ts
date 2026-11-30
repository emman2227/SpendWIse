import type { Expense, PaymentMethod } from '@spendwise/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../client';
import { invalidateFinanceQueries } from './query-invalidation';

export interface ExpensesFilter {
  categoryId?: string;
  month?: number;
  year?: number;
  search?: string;
}

export interface CreateExpensePayload {
  amount: number;
  categoryId: string;
  description: string;
  paymentMethod: PaymentMethod;
  date: string;
  notes?: string;
}

export type UpdateExpensePayload = Partial<CreateExpensePayload>;

export const useExpenses = (filters?: ExpensesFilter) => {
  const queryParams = new URLSearchParams();
  if (filters?.categoryId) queryParams.set('categoryId', filters.categoryId);
  if (filters?.month !== undefined) queryParams.set('month', String(filters.month));
  if (filters?.year !== undefined) queryParams.set('year', String(filters.year));
  if (filters?.search) queryParams.set('search', filters.search);

  const queryString = queryParams.toString();
  const path = `/expenses${queryString ? `?${queryString}` : ''}`;

  return useQuery<Expense[]>({
    queryKey: ['expenses', filters],
    queryFn: () => api.get<Expense[]>(path),
  });
};

export const useCreateExpense = () => {
  const queryClient = useQueryClient();
  return useMutation<Expense, Error, CreateExpensePayload>({
    mutationFn: (payload) => api.post<Expense>('/expenses', payload),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
    },
  });
};

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();
  return useMutation<Expense, Error, { expenseId: string; payload: UpdateExpensePayload }>({
    mutationFn: ({ expenseId, payload }) => api.patch<Expense>(`/expenses/${expenseId}`, payload),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
    },
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (expenseId) => api.delete<void>(`/expenses/${expenseId}`),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
    },
  });
};
