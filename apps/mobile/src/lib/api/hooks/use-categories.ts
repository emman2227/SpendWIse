import type { Category } from '@spendwise/shared';
import { useQuery } from '@tanstack/react-query';

import { api } from '../client';

export const useCategories = () => {
  return useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => api.get<Category[]>('/categories'),
  });
};
