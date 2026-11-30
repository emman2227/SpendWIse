import { Tabs } from 'expo-router';
import { Home, Plus, ReceiptText, Sparkles, Target } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { BudgetFormSheet, ExpenseFormSheet } from '../../src/components/sheets';
import { useSheetStore } from '../../src/store/sheet-store';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_CONFIG: Record<string, { label: string; icon: typeof Home }> = {
  index: { label: 'Home', icon: Home },
  expenses: { label: 'Expenses', icon: ReceiptText },
  budgets: { label: 'Budgets', icon: Target },
  analytics: { label: 'Insights', icon: Sparkles },
};

function MobileTabBar({ state, emitter, navigateToTab, insets }: TabBarProps) {
  const { colors } = useTheme();
  const { openAddExpense } = useSheetStore();

  const visibleRoutes = state.routes.filter((route) => route.name in TAB_CONFIG);
  const leftRoutes = visibleRoutes.slice(0, 2);
  const rightRoutes = visibleRoutes.slice(2, 4);

  const renderTab = (route: (typeof visibleRoutes)[number]) => {
    const routeIndex = state.routes.findIndex((r) => r.key === route.key);
    const isFocused = state.index === routeIndex;
    const config = TAB_CONFIG[route.name];
    if (!config) return null;

    const Icon = config.icon;
    const color = isFocused ? colors.brand : colors.inkSoft;

    const onPress = () => {
      const event = emitter?.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event?.defaultPrevented) {
        navigateToTab?.(route.key);
      }
    };

    return (
      <TouchableOpacity
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        onPress={onPress}
        style={styles.tabItem}
      >
        <Icon size={21} color={color} />
        <Text style={[styles.tabLabel, { color }]}>{config.label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          backgroundColor: colors.paper,
          borderTopColor: colors.line,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {leftRoutes.map(renderTab)}

      <View style={styles.fabSlot}>
        <TouchableOpacity
          style={[
            styles.fabButton,
            {
              backgroundColor: colors.brand,
              ...colors.cardShadow,
            },
          ]}
          onPress={openAddExpense}
          accessibilityRole="button"
          accessibilityLabel="Quick add expense"
        >
          <Plus size={26} color="#FFFFFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {rightRoutes.map(renderTab)}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <MobileTabBar {...props} />}>
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="expenses" options={{ title: 'Expenses' }} />
        <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
        <Tabs.Screen name="analytics" options={{ title: 'Insights' }} />
      </Tabs>

      <ExpenseFormSheet />
      <BudgetFormSheet />
    </>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  fabSlot: {
    width: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabButton: {
    width: 52,
    height: 52,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
  },
});
