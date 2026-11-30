import type { QueryClient } from '@tanstack/react-query';

/**
 * Keeps dashboard, expenses, budgets, and alerts caches synchronized after any write mutation.
 */
export const invalidateFinanceQueries = async (queryClient: QueryClient): Promise<void> => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['analytics', 'dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['analytics', 'alerts'] }),
    queryClient.invalidateQueries({ queryKey: ['expenses'] }),
    queryClient.invalidateQueries({ queryKey: ['budgets'] }),
  ]);
};
