import { useQuery } from '@tanstack/react-query';

import { api } from '../client';

export interface DashboardTotals {
  totalExpenses: number;
  transactionCount: number;
}

export interface DashboardCategoryBudget {
  id: string;
  categoryId: string;
  categoryName?: string;
  limitAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentage: number;
}

export interface DashboardBudgetSummary {
  totalBudget: number;
  totalSpent: number;
  remaining: number;
  percentage: number;
  budgets?: DashboardCategoryBudget[];
}

export interface DashboardTransaction {
  id: string;
  amount: number;
  categoryId: string;
  description: string;
  paymentMethod?: string;
  date: string;
}

export interface DashboardCategoryBreakdown {
  categoryId: string;
  amount: number;
}

export interface DashboardInsight {
  id: string;
  title: string;
  message: string;
  type?: string;
  severity?: string;
}

export interface DashboardForecast {
  predictedSpend: number;
  confidence: number;
  confidenceExplanation?: string;
}

export interface DashboardData {
  totals: DashboardTotals;
  budgetSummary: DashboardBudgetSummary;
  recentTransactions: DashboardTransaction[];
  categoryBreakdown: DashboardCategoryBreakdown[];
  insights: DashboardInsight[];
  forecast?: DashboardForecast;
}

export const useDashboard = () => {
  return useQuery<DashboardData>({
    queryKey: ['analytics', 'dashboard'],
    queryFn: () => api.get<DashboardData>('/analytics/dashboard'),
  });
};
