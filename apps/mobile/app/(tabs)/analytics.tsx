import { formatCurrency } from '@spendwise/shared';
import { AlertTriangle, Lightbulb, Sparkles } from 'lucide-react-native';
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

import { Badge, EmptyState, InsightsSkeleton, SurfaceCard } from '../../src/components/ui';
import { useAlerts } from '../../src/lib/api/hooks/use-alerts';
import { useDashboard } from '../../src/lib/api/hooks/use-dashboard';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

export default function InsightsScreen() {
  const { colors, isDark } = useTheme();
  const [filter, setFilter] = useState<'all' | 'high' | 'forecast'>('all');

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

  const isRefreshing = isDashRefetching || isAlertsRefetching;
  const isLoading = isDashLoading || isAlertsLoading;

  const handleRefresh = async () => {
    await Promise.all([refetchDash(), refetchAlerts()]);
  };

  const insights = dashboardData?.insights ?? [];
  const forecast = dashboardData?.forecast;

  const allItems = [
    ...alerts.map((alert) => ({
      id: alert.id,
      title: `${alert.type.toUpperCase()}: ${alert.merchant || alert.category}`,
      message: alert.reason,
      severity: alert.severity,
      isAlert: true,
      category: alert.type,
    })),
    ...insights.map((insight) => ({
      id: insight.id,
      title: insight.title,
      message: insight.message,
      severity: insight.severity ?? 'medium',
      isAlert: false,
      category: 'AI Insight',
    })),
  ];

  const filteredItems = allItems.filter((item) => {
    if (filter === 'high') {
      return item.severity === 'high' || item.severity === 'critical';
    }
    return true;
  });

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
        {/* Compact Header */}
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.ink }]}>Insights</Text>
          {!isLoading ? <Badge variant="info">{allItems.length} signals</Badge> : null}
        </View>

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
                  { key: 'all', label: 'All Signals' },
                  { key: 'high', label: 'High Priority' },
                  { key: 'forecast', label: 'Forecast' },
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

            {/* Feed */}
            {filteredItems.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No signals right now"
                description="As you log more expenses, SpendWise will surface spending patterns, anomalies, and savings tips."
              />
            ) : (
              <View style={styles.feedList}>
                {filteredItems.map((item) => {
                  const isHigh = item.severity === 'high' || item.severity === 'critical';
                  return (
                    <SurfaceCard key={item.id} tone="default" style={styles.itemCard}>
                      <View style={styles.itemTop}>
                        <View style={styles.itemTagWrap}>
                          <View
                            style={[
                              styles.itemIconCircle,
                              {
                                backgroundColor: isHigh
                                  ? isDark
                                    ? 'rgba(226, 99, 77, 0.16)'
                                    : '#FEE2E2'
                                  : colors.surfaceMint,
                              },
                            ]}
                          >
                            {item.isAlert ? (
                              <AlertTriangle
                                size={15}
                                color={isHigh ? colors.danger : colors.brand}
                              />
                            ) : (
                              <Lightbulb size={15} color={colors.brand} />
                            )}
                          </View>
                          <Text style={[styles.itemCategory, { color: colors.inkSoft }]}>
                            {item.category}
                          </Text>
                        </View>

                        <Badge variant={isHigh ? 'danger' : 'neutral'}>
                          {String(item.severity)}
                        </Badge>
                      </View>

                      <Text style={[styles.itemTitle, { color: colors.ink }]}>{item.title}</Text>
                      <Text style={[styles.itemMessage, { color: colors.inkSoft }]}>
                        {item.message}
                      </Text>
                    </SurfaceCard>
                  );
                })}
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
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  feedList: {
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
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemMessage: {
    fontSize: 13,
    lineHeight: 19,
  },
});
