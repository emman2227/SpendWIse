import { formatCurrency } from '@spendwise/shared';
import { ChevronRight, Plus, Target } from 'lucide-react-native';
import { useState } from 'react';
import {
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  Badge,
  BudgetsSkeleton,
  EmptyState,
  ProgressBar,
  SurfaceCard,
} from '../../src/components/ui';
import {
  formatMonthLabel,
  getCurrentMonthSelection,
  type MonthSelection,
  MonthSwitcher,
} from '../../src/components/ui/MonthSwitcher';
import { useBudgetsSummary } from '../../src/lib/api/hooks/use-budgets';
import { getCategoryVisual } from '../../src/lib/categories/category-meta';
import { useSheetStore } from '../../src/store/sheet-store';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

export default function BudgetsScreen() {
  const { colors, isDark } = useTheme();
  const { openSetBudget } = useSheetStore();
  const [monthSelection, setMonthSelection] = useState<MonthSelection>(() =>
    getCurrentMonthSelection(),
  );

  const { data, isLoading, isRefetching, refetch } = useBudgetsSummary(
    monthSelection.month,
    monthSelection.year,
  );

  const totalBudget = data?.totalBudget ?? 0;
  const totalSpent = data?.totalSpent ?? 0;
  const remaining = data?.remaining ?? 0;
  const percentage = data?.percentage ?? 0;
  const categoryBudgets = data?.budgets ?? [];

  const getStatus = (pct: number): 'safe' | 'warning' | 'danger' => {
    if (pct >= 100) return 'danger';
    if (pct >= 80) return 'warning';
    return 'safe';
  };

  const overallStatus = getStatus(percentage);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.brand}
            colors={[colors.brand]}
          />
        }
      >
        {/* Compact Header with Month Switcher */}
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.ink }]}>Budgets</Text>
          <View style={styles.headerControls}>
            <MonthSwitcher value={monthSelection} onChange={setMonthSelection} />
            <TouchableOpacity
              style={[styles.setBtn, { backgroundColor: colors.brand }]}
              onPress={() =>
                openSetBudget({
                  month: monthSelection.month,
                  year: monthSelection.year,
                })
              }
            >
              <Plus size={15} color="#FFFFFF" />
              <Text style={styles.setBtnText}>Set</Text>
            </TouchableOpacity>
          </View>
        </View>

        {isLoading ? (
          <BudgetsSkeleton />
        ) : categoryBudgets.length === 0 ? (
          <EmptyState
            icon={Target}
            title={`No budgets for ${formatMonthLabel(monthSelection)}`}
            description="Set monthly category caps to track spending pace and avoid overspending."
            action={
              <TouchableOpacity
                style={[styles.ctaButton, { backgroundColor: colors.brand }]}
                onPress={() =>
                  openSetBudget({
                    month: monthSelection.month,
                    year: monthSelection.year,
                  })
                }
              >
                <Plus size={16} color="#FFFFFF" />
                <Text style={styles.ctaButtonText}>Create your first budget</Text>
              </TouchableOpacity>
            }
          />
        ) : (
          <>
            {/* Compact Monthly Cap Card */}
            <SurfaceCard tone="default" style={styles.overviewCard}>
              <View style={styles.overviewTop}>
                <View>
                  <Text style={[styles.overviewLabel, { color: colors.inkSoft }]}>
                    Monthly Cap · {formatMonthLabel(monthSelection)}
                  </Text>
                  <Text style={[styles.overviewAmount, { color: colors.ink }]}>
                    {formatCurrency(totalSpent)}
                    <Text style={[styles.overviewLimit, { color: colors.inkSoft }]}>
                      {' '}
                      / {formatCurrency(totalBudget)}
                    </Text>
                  </Text>
                </View>

                <Badge
                  variant={
                    overallStatus === 'danger'
                      ? 'danger'
                      : overallStatus === 'warning'
                        ? 'warning'
                        : 'success'
                  }
                >
                  {percentage}%
                </Badge>
              </View>

              <ProgressBar value={percentage} status={overallStatus} size="md" />

              <View style={styles.overviewFooter}>
                <Text style={[styles.footerText, { color: colors.inkSoft }]}>
                  {remaining >= 0
                    ? `${formatCurrency(remaining)} remaining`
                    : `${formatCurrency(Math.abs(remaining))} over total cap`}
                </Text>
                <Text
                  style={[
                    styles.footerStatus,
                    {
                      color:
                        overallStatus === 'danger'
                          ? colors.danger
                          : overallStatus === 'warning'
                            ? colors.warning
                            : colors.emerald,
                    },
                  ]}
                >
                  {overallStatus === 'danger'
                    ? 'Exceeded'
                    : overallStatus === 'warning'
                      ? 'Near limit'
                      : 'On track'}
                </Text>
              </View>
            </SurfaceCard>

            {/* Tappable Category Rows */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>Category Limits</Text>
              <Text style={[styles.sectionHint, { color: colors.inkSoft }]}>Tap row to edit</Text>
            </View>

            <SurfaceCard tone="default" style={styles.listCard}>
              {categoryBudgets.map((budget, idx) => {
                const status = getStatus(budget.percentage);
                const catName = budget.categoryName ?? budget.categoryId;
                const visual = getCategoryVisual(catName, colors, isDark);
                const Icon = visual.icon;
                const isLast = idx === categoryBudgets.length - 1;

                return (
                  <TouchableOpacity
                    key={budget.id}
                    style={[
                      styles.budgetRow,
                      !isLast && { borderBottomWidth: 1, borderBottomColor: colors.line },
                    ]}
                    onPress={() =>
                      openSetBudget({
                        budget,
                        month: monthSelection.month,
                        year: monthSelection.year,
                      })
                    }
                  >
                    <View style={styles.budgetRowTop}>
                      <View style={styles.budgetIdentity}>
                        <View style={[styles.iconCircle, { backgroundColor: visual.bgColor }]}>
                          <Icon size={16} color={visual.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[styles.categoryName, { color: colors.ink }]}
                            numberOfLines={1}
                          >
                            {catName}
                          </Text>
                          <Text style={[styles.remainingSub, { color: colors.inkSoft }]}>
                            {budget.remainingAmount >= 0
                              ? `${formatCurrency(budget.remainingAmount)} left`
                              : `${formatCurrency(Math.abs(budget.remainingAmount))} over`}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.ratioRight}>
                        <Text style={[styles.spentAmount, { color: colors.ink }]}>
                          {formatCurrency(budget.spentAmount)}
                        </Text>
                        <Text style={[styles.limitSub, { color: colors.inkSoft }]}>
                          of {formatCurrency(budget.limitAmount)}
                        </Text>
                      </View>

                      <ChevronRight size={16} color={colors.inkSoft} />
                    </View>

                    <ProgressBar value={budget.percentage} status={status} size="sm" />
                  </TouchableOpacity>
                );
              })}
            </SurfaceCard>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: spacing.md + 2,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  setBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: radii.full,
  },
  setBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.full,
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  overviewCard: {
    gap: 12,
  },
  overviewTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  overviewLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  overviewAmount: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: -0.5,
  },
  overviewLimit: {
    fontSize: 15,
    fontWeight: '600',
  },
  overviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footerStatus: {
    fontSize: 12,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: '600',
  },
  listCard: {
    padding: spacing.md,
  },
  budgetRow: {
    paddingVertical: 12,
    gap: 10,
  },
  budgetRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  budgetIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
  },
  remainingSub: {
    fontSize: 12,
    marginTop: 1,
  },
  ratioRight: {
    alignItems: 'flex-end',
  },
  spentAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  limitSub: {
    fontSize: 11,
  },
});
