import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { radii, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export interface MonthSelection {
  month: number; // 1-12
  year: number;
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const getCurrentMonthSelection = (now = new Date()): MonthSelection => ({
  month: now.getMonth() + 1,
  year: now.getFullYear(),
});

export const formatMonthLabel = ({ month, year }: MonthSelection): string => {
  const name = SHORT_MONTHS[month - 1] ?? 'Jan';
  return `${name} ${year}`;
};

export const stepMonth = ({ month, year }: MonthSelection, delta: -1 | 1): MonthSelection => {
  const nextMonth = month + delta;
  if (nextMonth < 1) {
    return { month: 12, year: year - 1 };
  }
  if (nextMonth > 12) {
    return { month: 1, year: year + 1 };
  }
  return { month: nextMonth, year };
};

export const isCurrentOrFutureMonth = (selection: MonthSelection, now = new Date()): boolean => {
  const current = getCurrentMonthSelection(now);
  return (
    selection.year > current.year ||
    (selection.year === current.year && selection.month >= current.month)
  );
};

export interface MonthSwitcherProps {
  value: MonthSelection;
  onChange: (next: MonthSelection) => void;
}

/**
 * Compact mobile month selector pill (`< Nov 2026 >`) capped at the current month.
 */
export const MonthSwitcher = ({ value, onChange }: MonthSwitcherProps) => {
  const { colors } = useTheme();
  const disableNext = isCurrentOrFutureMonth(value);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.paper,
          borderColor: colors.line,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.arrowButton}
        onPress={() => onChange(stepMonth(value, -1))}
        accessibilityLabel="Previous month"
      >
        <ChevronLeft size={16} color={colors.ink} />
      </TouchableOpacity>

      <Text style={[styles.label, { color: colors.ink }]}>{formatMonthLabel(value)}</Text>

      <TouchableOpacity
        style={[styles.arrowButton, disableNext && styles.disabledArrow]}
        onPress={() => {
          if (!disableNext) {
            onChange(stepMonth(value, 1));
          }
        }}
        disabled={disableNext}
        accessibilityLabel="Next month"
      >
        <ChevronRight size={16} color={disableNext ? colors.inkSoft : colors.ink} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
    height: 34,
    gap: 2,
  },
  arrowButton: {
    width: 26,
    height: 26,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledArrow: {
    opacity: 0.4,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 64,
    textAlign: 'center',
  },
});
