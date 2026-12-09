import { formatCurrency } from '@spendwise/shared';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronRight,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { SheetErrorBanner } from '../../src/components/sheets/SheetErrorBanner';
import {
  Badge,
  type BadgeVariant,
  EmptyState,
  InsightsSkeleton,
  SurfaceCard,
} from '../../src/components/ui';
import {
  useAlerts,
  useDismissAlert,
  useDismissAllAlerts,
} from '../../src/lib/api/hooks/use-alerts';
import { useDashboard } from '../../src/lib/api/hooks/use-dashboard';
import { useGenerateAnalytics } from '../../src/lib/api/hooks/use-insights';
import { openInsightChat } from '../../src/lib/navigation/open-insight';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

type InsightsFilter = 'all' | 'insights' | 'alerts';

const getInsightBadgeVariant = (severity?: string): BadgeVariant => {
  switch (severity) {
    case 'critical':
      return 'danger';
    case 'warning':
      return 'warning';
    case 'positive':
      return 'success';
    default:
      return 'info';
  }
};

const getAlertBadgeVariant = (severity?: string): BadgeVariant => {
  switch (severity) {
    case 'danger':
      return 'danger';
    case 'warning':
      return 'warning';
    default:
      return 'info';
  }
};

export default function InsightsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [filter, setFilter] = useState<InsightsFilter>('all');
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: dashboardData,
    isLoading: isDashLoading,
    isRefetching: isDashRefetching,
    refetch: refetchDash,
  } = useDashboard();
  const {
    data: alerts = [],
    isLoading: isAlertsLoading,
    isRefetching: isAlertsRefetching,
    refetch: refetchAlerts,
  } = useAlerts();

  const generateAnalytics = useGenerateAnalytics();
  const dismissAlert = useDismissAlert();
  const dismissAllAlerts = useDismissAllAlerts();

  const isRefreshing = isDashRefetching || isAlertsRefetching;
  const isLoading = isDashLoading || isAlertsLoading;

  const insights = dashboardData?.insights ?? [];
  const forecast = dashboardData?.forecast;
  const activeAlerts = useMemo(
    () => alerts.filter((alert) => alert.status !== 'dismissed'),
    [alerts],
  );

  const handleRefresh = async () => {
    setActionError(null);
    await Promise.all([refetchDash(), refetchAlerts()]);
  };

  const handleGenerateAi = async () => {
    setActionError(null);
    try {
      await generateAnalytics.mutateAsync();
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not refresh AI insights. Please try again.',
      );
    }
  };

  const handleDismissAlert = async (alertId: string) => {
    setActionError(null);
    try {
      await dismissAlert.mutateAsync(alertId);
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not dismiss alert. Please try again.',
      );
    }
  };

  const handleDismissAll = async () => {
    setActionError(null);
    try {
      await dismissAllAlerts.mutateAsync();
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not dismiss alerts. Please try again.',
      );
    }
  };

  const showInsights = filter === 'all' || filter === 'insights';
  const showAlerts = filter === 'all' || filter === 'alerts';
  const visibleInsights = showInsights ? insights : [];
  const visibleAlerts = showAlerts ? activeAlerts : [];
  const hasVisibleFeed = visibleInsights.length > 0 || visibleAlerts.length > 0;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void handleRefresh()}
            tintColor={colors.brand}
            colors={[colors.brand]}
          />
        }
      >
        {/* Compact Header + Refresh AI CTA */}
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.ink }]}>Insights</Text>

          <TouchableOpacity
            style={[
              styles.refreshAiBtn,
              {
                backgroundColor: colors.paper,
                borderColor: colors.line,
              },
              generateAnalytics.isPending && styles.disabledBtn,
            ]}
            onPress={() => void handleGenerateAi()}
            disabled={generateAnalytics.isPending}
          >
            {generateAnalytics.isPending ? (
              <ActivityIndicator size="small" color={colors.brand} />
            ) : (
              <RefreshCw size={14} color={colors.brand} />
            )}
            <Text style={[styles.refreshAiText, { color: colors.ink }]}>
              {generateAnalytics.isPending ? 'Analyzing...' : 'Refresh AI'}
            </Text>
          </TouchableOpacity>
        </View>

        {actionError ? (
          <SheetErrorBanner
            message={actionError}
            onRetry={() => void handleGenerateAi()}
            disabled={generateAnalytics.isPending}
          />
        ) : null}

        {isLoading ? (
          <InsightsSkeleton />
        ) : (
          <>
            {/* Forecast Strip */}
            {forecast ? (
              <SurfaceCard tone="mint" style={styles.forecastCard}>
                <View style={styles.forecastTop}>
                  <View style={styles.forecastIconTitle}>
                    <View
                      style={[
                        styles.forecastIconBox,
                        {
                          backgroundColor: isDark
                            ? 'rgba(41, 184, 168, 0.25)'
                            : 'rgba(15, 123, 113, 0.15)',
                        },
                      ]}
                    >
                      <Sparkles size={18} color={colors.brand} />
                    </View>
                    <View>
                      <Text style={[styles.forecastLabel, { color: colors.brand }]}>
                        Projected Month End
                      </Text>
                      <Text style={[styles.forecastAmount, { color: colors.ink }]}>
                        {formatCurrency(forecast.predictedSpend)}
                      </Text>
                    </View>
                  </View>
                  <Badge variant="info">{forecast.confidence}% conf.</Badge>
                </View>

                <Text style={[styles.forecastExplanation, { color: colors.inkSoft }]}>
                  {forecast.confidenceExplanation ??
                    'Based on your recent burn rate and recurring commitments.'}
                </Text>
              </SurfaceCard>
            ) : null}

            {/* Segmented Filter Pills */}
            <View style={styles.filterRow}>
              {(
                [
                  { key: 'all', label: `All (${insights.length + activeAlerts.length})` },
                  { key: 'insights', label: `AI Insights (${insights.length})` },
                  { key: 'alerts', label: `Alerts (${activeAlerts.length})` },
                ] as const
              ).map((tab) => {
                const active = filter === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={[
                      styles.filterPill,
                      {
                        backgroundColor: active ? colors.brand : colors.paper,
                        borderColor: active ? colors.brand : colors.line,
                      },
                    ]}
                    onPress={() => setFilter(tab.key)}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        { color: active ? '#FFFFFF' : colors.inkSoft },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {!hasVisibleFeed ? (
              <EmptyState
                icon={Sparkles}
                title={filter === 'alerts' ? 'No active alerts' : 'No AI insights generated yet'}
                description={
                  filter === 'alerts'
                    ? 'You are within your budget thresholds right now.'
                    : 'Tap Refresh AI to analyze your recent spending and ask follow-up questions.'
                }
                action={
                  filter !== 'alerts' ? (
                    <TouchableOpacity
                      style={[styles.ctaButton, { backgroundColor: colors.brand }]}
                      onPress={() => void handleGenerateAi()}
                      disabled={generateAnalytics.isPending}
                    >
                      <Sparkles size={15} color="#FFFFFF" />
                      <Text style={styles.ctaButtonText}>Generate Insights</Text>
                    </TouchableOpacity>
                  ) : undefined
                }
              />
            ) : (
              <View style={styles.feedSections}>
                {/* AI Insights Section (Tappable -> Deep-Dive Chat) */}
                {visibleInsights.length > 0 ? (
                  <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: colors.ink }]}>AI Insights</Text>
                      <Text style={[styles.sectionHint, { color: colors.inkSoft }]}>
                        Tap to chat
                      </Text>
                    </View>

                    <View style={styles.cardsStack}>
                      {visibleInsights.map((insight) => {
                        const badgeVariant = getInsightBadgeVariant(insight.severity);
                        return (
                          <TouchableOpacity
                            key={insight.id}
                            activeOpacity={0.85}
                            onPress={() => openInsightChat(router, insight)}
                          >
                            <SurfaceCard tone="default" style={styles.itemCard}>
                              <View style={styles.itemTop}>
                                <View style={styles.itemTagWrap}>
                                  <View
                                    style={[
                                      styles.itemIconCircle,
                                      { backgroundColor: colors.surfaceMint },
                                    ]}
                                  >
                                    <Sparkles size={14} color={colors.brand} />
                                  </View>
                                  <Text style={[styles.itemCategory, { color: colors.inkSoft }]}>
                                    {insight.type ?? 'Insight'}
                                  </Text>
                                </View>

                                <Badge variant={badgeVariant}>
                                  {String(insight.severity ?? 'info')}
                                </Badge>
                              </View>

                              <Text style={[styles.itemTitle, { color: colors.ink }]}>
                                {insight.title}
                              </Text>
                              <Text
                                style={[styles.itemMessage, { color: colors.inkSoft }]}
                                numberOfLines={3}
                              >
                                {insight.message}
                              </Text>

                              <View style={[styles.askRow, { borderTopColor: colors.line }]}>
                                <View style={styles.askRowLeft}>
                                  <MessageSquareText size={14} color={colors.brand} />
                                  <Text style={[styles.askRowText, { color: colors.brand }]}>
                                    Ask SpendWise AI
                                  </Text>
                                </View>
                                <ChevronRight size={16} color={colors.brand} />
                              </View>
                            </SurfaceCard>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                {/* Alerts Section (Dismissible) */}
                {visibleAlerts.length > 0 ? (
                  <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: colors.ink }]}>
                        Spending Alerts
                      </Text>
                      {visibleAlerts.length > 1 ? (
                        <TouchableOpacity
                          onPress={() => void handleDismissAll()}
                          disabled={dismissAllAlerts.isPending}
                        >
                          <Text style={[styles.dismissAllText, { color: colors.brand }]}>
                            {dismissAllAlerts.isPending ? 'Dismissing...' : 'Dismiss all'}
                          </Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>

                    <View style={styles.cardsStack}>
                      {visibleAlerts.map((alert) => {
                        const badgeVariant = getAlertBadgeVariant(alert.severity);
                        const isDanger = alert.severity === 'danger';
                        return (
                          <SurfaceCard key={alert.id} tone="default" style={styles.itemCard}>
                            <View style={styles.itemTop}>
                              <View style={styles.itemTagWrap}>
                                <View
                                  style={[
                                    styles.itemIconCircle,
                                    {
                                      backgroundColor: isDanger
                                        ? isDark
                                          ? 'rgba(226, 99, 77, 0.16)'
                                          : '#FEE2E2'
                                        : colors.surfaceMuted,
                                    },
                                  ]}
                                >
                                  <AlertTriangle
                                    size={14}
                                    color={isDanger ? colors.danger : colors.warning}
                                  />
                                </View>
                                <Text style={[styles.itemCategory, { color: colors.inkSoft }]}>
                                  {alert.type.replace(/_/g, ' ')}
                                </Text>
                              </View>

                              <View style={styles.alertRightActions}>
                                <Badge variant={badgeVariant}>{alert.severity}</Badge>
                                <TouchableOpacity
                                  style={[
                                    styles.dismissBtn,
                                    { backgroundColor: colors.surfaceMuted },
                                  ]}
                                  onPress={() => void handleDismissAlert(alert.id)}
                                  disabled={dismissAlert.isPending}
                                  accessibilityLabel="Dismiss alert"
                                >
                                  <X size={14} color={colors.inkSoft} />
                                </TouchableOpacity>
                              </View>
                            </View>

                            <Text style={[styles.itemTitle, { color: colors.ink }]}>
                              {alert.merchant || alert.category}
                            </Text>
                            <Text style={[styles.itemMessage, { color: colors.inkSoft }]}>
                              {alert.reason}
                            </Text>
                          </SurfaceCard>
                        );
                      })}
                    </View>
                  </View>
                ) : null}
              </View>
            )}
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
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  refreshAiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  refreshAiText: {
    fontSize: 12,
    fontWeight: '700',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  forecastCard: {
    gap: 10,
  },
  forecastTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  forecastIconTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  forecastIconBox: {
    width: 38,
    height: 38,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forecastLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  forecastAmount: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  forecastExplanation: {
    fontSize: 13,
    lineHeight: 18,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  filterPillText: {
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
  feedSections: {
    gap: spacing.lg,
  },
  sectionBlock: {
    gap: spacing.sm + 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: '600',
  },
  dismissAllText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardsStack: {
    gap: spacing.sm + 2,
  },
  itemCard: {
    padding: spacing.md,
    gap: 8,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTagWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemIconCircle: {
    width: 28,
    height: 28,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemCategory: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  alertRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dismissBtn: {
    width: 26,
    height: 26,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemMessage: {
    fontSize: 13,
    lineHeight: 19,
  },
  askRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 2,
    borderTopWidth: 1,
  },
  askRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  askRowText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
