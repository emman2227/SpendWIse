import { create } from 'zustand';

import { getCurrentMonthSelection } from '../components/ui/MonthSwitcher';
import type { BudgetSummaryItem } from '../lib/api/hooks/use-budgets';

export interface EditableExpense {
  id: string;
  amount: number;
  categoryId: string;
  description: string;
  paymentMethod?: string;
  date: string;
  notes?: string;
}

interface SheetState {
  expenseSheetOpen: boolean;
  editingExpense: EditableExpense | null;
  budgetSheetOpen: boolean;
  editingBudget: BudgetSummaryItem | null;
  budgetMonth: number;
  budgetYear: number;
  openAddExpense: () => void;
  openEditExpense: (expense: EditableExpense) => void;
  closeExpenseSheet: () => void;
  openSetBudget: (options?: {
    budget?: BudgetSummaryItem | null;
    month?: number;
    year?: number;
  }) => void;
  closeBudgetSheet: () => void;
}

export const useSheetStore = create<SheetState>((set) => {
  const current = getCurrentMonthSelection();
  return {
    expenseSheetOpen: false,
    editingExpense: null,
    budgetSheetOpen: false,
    editingBudget: null,
    budgetMonth: current.month,
    budgetYear: current.year,

    openAddExpense: () =>
      set({
        expenseSheetOpen: true,
        editingExpense: null,
      }),

    openEditExpense: (expense) =>
      set({
        expenseSheetOpen: true,
        editingExpense: expense,
      }),

    closeExpenseSheet: () =>
      set({
        expenseSheetOpen: false,
        editingExpense: null,
      }),

    openSetBudget: (options) => {
      const fallback = getCurrentMonthSelection();
      set({
        budgetSheetOpen: true,
        editingBudget: options?.budget ?? null,
        budgetMonth: options?.month ?? fallback.month,
        budgetYear: options?.year ?? fallback.year,
      });
    },

    closeBudgetSheet: () =>
      set({
        budgetSheetOpen: false,
        editingBudget: null,
      }),
  };
});
