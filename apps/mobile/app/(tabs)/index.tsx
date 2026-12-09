import { formatCurrency } from '@spendwise/shared';
import { useRouter } from 'expo-router';
import { ChevronRight, Plus, ReceiptText, Sparkles, Target } from 'lucide-react-native';
import { useMemo } from 'react';
import {
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Badge, EmptyState, HomeSkeleton, ProgressBar, SurfaceCard } from '../../src/components/ui';
import { formatMonthLabel, getCurrentMonthSelection } from '../../src/components/ui/MonthSwitcher';
import { useCategories } from '../../src/lib/api/hooks/use-categories';
import { useDashboard } from '../../src/lib/api/hooks/use-dashboard';
import { getCategoryVisual } from '../../src/lib/categories/category-meta';
import { formatRelativeDayLabel } from '../../src/lib/expenses/date-groups';
import { openInsightChat } from '../../src/lib/navigation/open-insight';
import { useSessionStore } from '../../src/store/session-store';
import { useSheetStore } from '../../src/store/sheet-store';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useSessionStore();
  const { colors, isDark } = useTheme();
  const { openAddExpense, openEditExpense, openSetBudget } = useSheetStore();

  const { data, isLoading, isRefetching, refetch } = useDashboard();
  const { data: categories = [] } = useCategories();

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories],
  );

  const totalSpent = data?.totals?.totalExpenses ?? 0;
  const transactionCount = data?.totals?.transactionCount ?? 0;
  const totalBudget = data?.budgetSummary?.totalBudget ?? 0;
  const budgetRemaining = data?.budgetSummary?.remaining ?? 0;
  const budgetPercentage = data?.budgetSummary?.percentage ?? 0;
  const forecastSpend = data?.forecast?.predictedSpend ?? totalSpent;
  const forecastConfidence = data?.forecast?.confidence ?? 85;
  const topInsight = data?.insights?.[0];
  const recentTransactions = data?.recentTransactions ?? [];
  const categoryBreakdown = data?.categoryBreakdown ?? [];

  const firstName = user?.name?.trim().split(' ')[0] || 'there';
  const initials = (user?.name ?? 'SW')
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const currentMonthLabel = formatMonthLabel(getCurrentMonthSelection());
  const isZeroData = totalBudget === 0 && transactionCount === 0 && recentTransactions.length === 0;
  const budgetStatus: 'safe' | 'warning' | 'danger' =
    budgetPercentage >= 100 ? 'danger' : budgetPercentage >= 80 ? 'warning' : 'safe';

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
        {/* Compact Mobile Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.greetingWrap}>
            <Text style={[styles.greeting, { color: colors.ink }]}>Hi, {firstName}</Text>
            <View
              style={[
                styles.monthBadge,
                { backgroundColor: colors.paper, borderColor: colors.line },
              ]}
            >
              <Text style={[styles.monthBadgeText, { color: colors.inkSoft }]}>
                {currentMonthLabel}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.avatarButton,
              {
                backgroundColor: isDark ? 'rgba(41, 184, 168, 0.2)' : 'rgba(15, 123, 113, 0.12)',
                borderColor: colors.brand,
              },
            ]}
            onPress={() => router.push('/profile')}
            accessibilityLabel="Open profile"
          >
            <Text style={[styles.avatarText, { color: colors.brand }]}>{initials || 'SW'}</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <HomeSkeleton />
        ) : (
          <>
            {/* Hero Card or Guided Onboarding Card */}
            {isZeroData ? (
              <SurfaceCard tone="mint" style={styles.heroCard}>
                <Text style={[styles.heroLabel, { color: colors.brand }]}>GETTING STARTED</Text>
                <Text style={[styles.onboardingTitle, { color: colors.ink }]}>
                  Set your monthly pace
                </Text>
                <Text style={[styles.onboardingDesc, { color: colors.inkSoft }]}>
                  Start by setting a monthly category limit or logging your first expense.
                </Text>
                <View style={styles.onboardingActions}>
                  <TouchableOpacity
                    style={[styles.primaryCta, { backgroundColor: colors.brand }]}
                    onPress={() => openSetBudget()}
                  >
                    <Target size={16} color="#FFFFFF" />
                    <Text style={styles.primaryCtaText}>Set monthly budget</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.secondaryCta,
                      { backgroundColor: colors.paper, borderColor: colors.line },
                    ]}
                    onPress={openAddExpense}
                  >
                    <Plus size={16} color={colors.brand} />
                    <Text style={[styles.secondaryCtaText, { color: colors.ink }]}>
                      Log expense
                    </Text>
                  </TouchableOpacity>
                </View>
              </SurfaceCard>
            ) : (
              <SurfaceCard tone="default" style={styles.heroCard}>
                <View style={styles.heroTopRow}>
                  <Text style={[styles.heroLabel, { color: colors.inkSoft }]}>
                    Spent in {currentMonthLabel}
                  </Text>
                  {totalBudget > 0 ? (
                    <Badge
                      variant={
                        budgetStatus === 'danger'
                          ? 'danger'
                          : budgetStatus === 'warning'
                            ? 'warning'
                            : 'success'
                      }
                    >
                      {budgetPercentage}% of cap
                    </Badge>
                  ) : (
                    <Badge variant="info">{transactionCount} entries</Badge>
                  )}
                </View>

                <Text style={[styles.heroAmount, { color: colors.ink }]}>
                  {formatCurrency(totalSpent)}
                </Text>

                {totalBudget > 0 ? (
                  <>
                    <ProgressBar value={budgetPercentage} status={budgetStatus} size="md" />
                    <View style={styles.heroFooterRow}>
                      <Text style={[styles.heroMeta, { color: colors.inkSoft }]}>
                        {budgetRemaining >= 0
                          ? `${formatCurrency(budgetRemaining)} left of ${formatCurrency(totalBudget)}`
                          : `${formatCurrency(Math.abs(budgetRemaining))} over ${formatCurrency(totalBudget)}`}
                      </Text>
                      <Text style={[styles.heroMetaStrong, { color: colors.brand }]}>
                        Est. {formatCurrency(forecastSpend)}
                      </Text>
                    </View>
                  </>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.inlineBudgetNudge,
                      { backgroundColor: colors.surfaceMuted, borderColor: colors.line },
                    ]}
                    onPress={() => openSetBudget()}
                  >
                    <Target size={15} color={colors.brand} />
                    <Text style={[styles.inlineNudgeText, { color: colors.ink }]}>
                      Set a monthly budget to track your pace
                    </Text>
                    <ChevronRight size={15} color={colors.inkSoft} />
                  </TouchableOpacity>
                )}
              </SurfaceCard>
            )}

            {/* Quick Action Pills */}
            <View style={styles.quickActionsRow}>
              <TouchableOpacity
                style={[styles.quickActionPill, { backgroundColor: colors.brand }]}
                onPress={openAddExpense}
              >
                <Plus size={16} color="#FFFFFF" />
                <Text style={styles.quickActionPrimaryText}>Add Expense</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.quickActionPill,
                  { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1 },
                ]}
                onPress={() => openSetBudget()}
              >
                <Target size={15} color={colors.brand} />
                <Text style={[styles.quickActionText, { color: colors.ink }]}>Set Budget</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.quickActionPill,
                  { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1 },
                ]}
                onPress={() => router.push('/(tabs)/analytics')}
              >
                <Sparkles size={15} color={colors.brand} />
                <Text style={[styles.quickActionText, { color: colors.ink }]}>Insights</Text>
              </TouchableOpacity>
            </View>

            {/* Compact AI Insight Strip */}
            {topInsight ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => openInsightChat(router, topInsight)}
              >
                <SurfaceCard tone="mint" style={styles.insightStrip}>
                  <View style={styles.insightStripRow}>
                    <View
                      style={[
                        styles.insightIconBox,
                        {
                          backgroundColor: isDark
                            ? 'rgba(41, 184, 168, 0.24)'
                            : 'rgba(15, 123, 113, 0.14)',
                        },
                      ]}
                    >
                      <Sparkles size={16} color={colors.brand} />
                    </View>
                    <View style={styles.insightTextCol}>
                      <View style={styles.insightTitleRow}>
                        <Text
                          style={[styles.insightTitle, { color: colors.ink }]}
                          numberOfLines={1}
                        >
                          {topInsight.title}
                        </Text>
                        <Text style={[styles.confidenceTag, { color: colors.brand }]}>
                          {forecastConfidence}% conf.
                        </Text>
                      </View>
                      <Text
                        style={[styles.insightMessage, { color: colors.inkSoft }]}
                        numberOfLines={2}
                      >
                        {topInsight.message}
                      </Text>
                    </View>
                    <ChevronRight size={16} color={colors.inkSoft} />
                  </View>
                </SurfaceCard>
              </TouchableOpacity>
            ) : null}

            {/* Top Categories Horizontal Strip */}
            {categoryBreakdown.length > 0 ? (
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.ink }]}>Top Spending</Text>
                  <TouchableOpacity onPress={() => router.push('/(tabs)/budgets')}>
                    <Text style={[styles.sectionLink, { color: colors.brand }]}>Budgets</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoryStrip}
                >
                  {categoryBreakdown.slice(0, 5).map((item) => {
                    const catLabel = categoryNameById.get(item.categoryId) ?? item.categoryId;
                    const visual = getCategoryVisual(catLabel, colors, isDark);
                    const Icon = visual.icon;
                    return (
                      <View
                        key={item.categoryId}
                        style={[
                          styles.categoryMiniCard,
                          {
                            backgroundColor: colors.paper,
                            borderColor: colors.line,
                            ...colors.cardShadow,
                          },
                        ]}
                      >
                        <View style={[styles.miniIconCircle, { backgroundColor: visual.bgColor }]}>
                          <Icon size={15} color={visual.color} />
                        </View>
                        <Text
                          style={[styles.miniCatName, { color: colors.inkSoft }]}
                          numberOfLines={1}
                        >
                          {catLabel}
                        </Text>
                        <Text style={[styles.miniCatAmount, { color: colors.ink }]}>
                          {formatCurrency(item.amount)}
                        </Text>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            {/* Recent Activity */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.ink }]}>Recent Activity</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/expenses')}>
                  <Text style={[styles.sectionLink, { color: colors.brand }]}>See all</Text>
                </TouchableOpacity>
              </View>

              {recentTransactions.length === 0 ? (
                <EmptyState
                  icon={ReceiptText}
                  title="No expenses logged yet"
                  description="Tap + below to record your first expense."
                  action={
                    <TouchableOpacity
                      style={[styles.primaryCta, { backgroundColor: colors.brand }]}
                      onPress={openAddExpense}
                    >
                      <Plus size={16} color="#FFFFFF" />
                      <Text style={styles.primaryCtaText}>Add Expense</Text>
                    </TouchableOpacity>
                  }
                />
              ) : (
                <SurfaceCard tone="default" style={styles.recentListCard}>
                  {recentTransactions.slice(0, 5).map((tx, idx, list) => {
                    const catLabel = categoryNameById.get(tx.categoryId) ?? tx.categoryId;
                    const visual = getCategoryVisual(catLabel, colors, isDark);
                    const Icon = visual.icon;
                    const isLast = idx === list.length - 1;

                    return (
                      <TouchableOpacity
                        key={tx.id}
                        style={[
                          styles.txRow,
                          !isLast && { borderBottomWidth: 1, borderBottomColor: colors.line },
                        ]}
                        onPress={() => openEditExpense(tx)}
                      >
                        <View style={[styles.txIconCircle, { backgroundColor: visual.bgColor }]}>
                          <Icon size={17} color={visual.color} />
                        </View>

                        <View style={styles.txBody}>
                          <Text style={[styles.txTitle, { color: colors.ink }]} numberOfLines={1}>
                            {tx.description}
                          </Text>
                          <Text style={[styles.txSub, { color: colors.inkSoft }]} numberOfLines={1}>
                            {catLabel} · {formatRelativeDayLabel(tx.date)}
                          </Text>
                        </View>

                        <Text style={[styles.txAmount, { color: colors.ink }]}>
                          -{formatCurrency(tx.amount)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </SurfaceCard>
              )}
            </View>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  greetingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  monthBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  monthBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
  },
  heroCard: {
    gap: 12,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  heroAmount: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  heroFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroMeta: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  heroMetaStrong: {
    fontSize: 12,
    fontWeight: '700',
  },
  inlineBudgetNudge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.lg,
    borderWidth: 1,
  },
  inlineNudgeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  onboardingTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  onboardingDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  onboardingActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radii.full,
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  secondaryCtaText: {
    fontSize: 13,
    fontWeight: '700',
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickActionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: radii.full,
  },
  quickActionPrimaryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  insightStrip: {
    padding: spacing.md,
  },
  insightStripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  insightIconBox: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightTextCol: {
    flex: 1,
    gap: 2,
  },
  insightTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  insightTitle: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  confidenceTag: {
    fontSize: 11,
    fontWeight: '700',
  },
  insightMessage: {
    fontSize: 12,
    lineHeight: 16,
  },
  sectionBlock: {
    gap: spacing.sm + 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  categoryStrip: {
    gap: 10,
    paddingVertical: 2,
  },
  categoryMiniCard: {
    width: 118,
    padding: 12,
    borderRadius: radii.xl,
    borderWidth: 1,
    gap: 6,
  },
  miniIconCircle: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniCatName: {
    fontSize: 12,
    fontWeight: '600',
  },
  miniCatAmount: {
    fontSize: 15,
    fontWeight: '800',
  },
  recentListCard: {
    padding: spacing.md,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  txIconCircle: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txBody: {
    flex: 1,
    gap: 2,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  txSub: {
    fontSize: 12,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
});
