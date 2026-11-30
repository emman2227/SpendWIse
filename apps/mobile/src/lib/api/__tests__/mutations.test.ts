import type { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { lightColors } from '../../../theme/tokens';
import { getCategoryVisual } from '../../categories/category-meta';
import { invalidateFinanceQueries } from '../hooks/query-invalidation';

describe('Finance Query Invalidation & Category Meta', () => {
  it('invalidates dashboard, alerts, expenses, and budgets queries after mutations', async () => {
    const invalidateQueries = vi.fn().mockResolvedValue(undefined);
    const mockClient = { invalidateQueries } as unknown as QueryClient;

    await invalidateFinanceQueries(mockClient);

    expect(invalidateQueries).toHaveBeenCalledTimes(4);
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['analytics', 'dashboard'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['analytics', 'alerts'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['expenses'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['budgets'] });
  });

  it('maps category names to consistent icons and theme colors', () => {
    const food = getCategoryVisual('Food & Dining', lightColors, false);
    const transport = getCategoryVisual('Transportation', lightColors, false);
    const fallback = getCategoryVisual('Custom Category', lightColors, false);

    expect(food.color).toBe(lightColors.warning);
    expect(transport.color).toBe(lightColors.brand);
    expect(fallback.color).toBe(lightColors.brand);
  });
});
