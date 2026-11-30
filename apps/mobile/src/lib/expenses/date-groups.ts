import type { Expense, PaymentMethod } from '@spendwise/shared';

export interface ExpenseDateSection {
  key: string;
  label: string;
  total: number;
  items: Expense[];
}

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  credit_card: 'Credit Card',
  debit_card: 'Debit Card',
  bank_transfer: 'Bank Transfer',
  e_wallet: 'E-Wallet',
};

export const formatPaymentMethodLabel = (method?: string): string => {
  if (!method) return 'Other';
  return PAYMENT_LABELS[method as PaymentMethod] ?? method.replace(/_/g, ' ');
};

const toDayKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Formats an expense ISO date into Today / Yesterday / readable short date.
 */
export const formatRelativeDayLabel = (dateInput: string | Date, now = new Date()): string => {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  const todayKey = toDayKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = toDayKey(yesterday);
  const targetKey = toDayKey(date);

  if (targetKey === todayKey) return 'Today';
  if (targetKey === yesterdayKey) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Groups expenses newest-first by calendar day for mobile ledger sections.
 */
export const groupExpensesByDate = (
  expenses: Expense[],
  now = new Date(),
): ExpenseDateSection[] => {
  const sorted = [...expenses].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  const map = new Map<string, ExpenseDateSection>();

  for (const item of sorted) {
    const parsed = new Date(item.date);
    const key = Number.isNaN(parsed.getTime()) ? 'invalid' : toDayKey(parsed);
    const existing = map.get(key);

    if (existing) {
      existing.items.push(item);
      existing.total += item.amount;
    } else {
      map.set(key, {
        key,
        label: formatRelativeDayLabel(parsed, now),
        total: item.amount,
        items: [item],
      });
    }
  }

  return Array.from(map.values());
};
