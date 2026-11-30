import type { Expense } from '@spendwise/shared';
import { describe, expect, it } from 'vitest';

import {
  formatPaymentMethodLabel,
  formatRelativeDayLabel,
  groupExpensesByDate,
} from '../date-groups';

const makeExpense = (
  overrides: Partial<Expense> & Pick<Expense, 'id' | 'date' | 'amount'>,
): Expense => ({
  userId: 'u1',
  categoryId: 'cat-1',
  description: 'Sample expense',
  paymentMethod: 'e_wallet',
  createdAt: overrides.date,
  updatedAt: overrides.date,
  ...overrides,
});

describe('Mobile Expense Date Grouping & Formatting', () => {
  const referenceNow = new Date('2026-11-30T14:00:00+08:00');

  it('formats Today, Yesterday, and older dates accurately', () => {
    expect(formatRelativeDayLabel('2026-11-30T09:15:00+08:00', referenceNow)).toBe('Today');
    expect(formatRelativeDayLabel('2026-11-29T18:30:00+08:00', referenceNow)).toBe('Yesterday');
    const older = formatRelativeDayLabel('2026-11-25T12:00:00+08:00', referenceNow);
    expect(older).toContain('Nov');
    expect(older).toContain('25');
  });

  it('groups expenses newest-first and computes daily subtotals', () => {
    const expenses: Expense[] = [
      makeExpense({ id: 'e1', date: '2026-11-29T10:00:00+08:00', amount: 120 }),
      makeExpense({ id: 'e2', date: '2026-11-30T08:00:00+08:00', amount: 50 }),
      makeExpense({ id: 'e3', date: '2026-11-30T12:30:00+08:00', amount: 150 }),
    ];

    const sections = groupExpensesByDate(expenses, referenceNow);
    expect(sections).toHaveLength(2);
    const [todaySection, yesterdaySection] = sections;
    expect(todaySection?.label).toBe('Today');
    expect(todaySection?.total).toBe(200);
    expect(todaySection?.items.map((i) => i.id)).toEqual(['e3', 'e2']);
    expect(yesterdaySection?.label).toBe('Yesterday');
    expect(yesterdaySection?.total).toBe(120);
  });

  it('formats payment method labels cleanly', () => {
    expect(formatPaymentMethodLabel('e_wallet')).toBe('E-Wallet');
    expect(formatPaymentMethodLabel('credit_card')).toBe('Credit Card');
    expect(formatPaymentMethodLabel('cash')).toBe('Cash');
  });
});
