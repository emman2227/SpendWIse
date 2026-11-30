import { describe, expect, it } from 'vitest';

import { formatMonthLabel, isCurrentOrFutureMonth, stepMonth } from '../MonthSwitcher';

describe('MonthSwitcher Helpers', () => {
  it('formats month and year cleanly', () => {
    expect(formatMonthLabel({ month: 1, year: 2026 })).toBe('Jan 2026');
    expect(formatMonthLabel({ month: 11, year: 2026 })).toBe('Nov 2026');
  });

  it('steps across year boundaries properly', () => {
    expect(stepMonth({ month: 1, year: 2026 }, -1)).toEqual({ month: 12, year: 2025 });
    expect(stepMonth({ month: 12, year: 2026 }, 1)).toEqual({ month: 1, year: 2027 });
  });

  it('detects current and future months relative to reference date', () => {
    const now = new Date('2026-11-30T10:00:00+08:00');
    expect(isCurrentOrFutureMonth({ month: 11, year: 2026 }, now)).toBe(true);
    expect(isCurrentOrFutureMonth({ month: 12, year: 2026 }, now)).toBe(true);
    expect(isCurrentOrFutureMonth({ month: 10, year: 2026 }, now)).toBe(false);
  });
});
