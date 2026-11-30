import { beforeEach, describe, expect, it } from 'vitest';

import { useSheetStore } from '../sheet-store';

describe('Sheet Store', () => {
  beforeEach(() => {
    useSheetStore.getState().closeExpenseSheet();
    useSheetStore.getState().closeBudgetSheet();
  });

  it('opens and closes add/edit expense sheets', () => {
    useSheetStore.getState().openAddExpense();
    expect(useSheetStore.getState().expenseSheetOpen).toBe(true);
    expect(useSheetStore.getState().editingExpense).toBeNull();

    const sampleExpense = {
      id: 'exp-1',
      amount: 25,
      categoryId: 'cat-1',
      description: 'Coffee',
      date: '2026-11-30T10:00:00+08:00',
    };
    useSheetStore.getState().openEditExpense(sampleExpense);
    expect(useSheetStore.getState().expenseSheetOpen).toBe(true);
    expect(useSheetStore.getState().editingExpense?.id).toBe('exp-1');

    useSheetStore.getState().closeExpenseSheet();
    expect(useSheetStore.getState().expenseSheetOpen).toBe(false);
    expect(useSheetStore.getState().editingExpense).toBeNull();
  });

  it('opens and closes budget sheets with month/year context', () => {
    useSheetStore.getState().openSetBudget({ month: 10, year: 2026 });
    expect(useSheetStore.getState().budgetSheetOpen).toBe(true);
    expect(useSheetStore.getState().budgetMonth).toBe(10);
    expect(useSheetStore.getState().budgetYear).toBe(2026);

    useSheetStore.getState().closeBudgetSheet();
    expect(useSheetStore.getState().budgetSheetOpen).toBe(false);
    expect(useSheetStore.getState().editingBudget).toBeNull();
  });
});
