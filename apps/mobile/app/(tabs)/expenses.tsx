import { formatCurrency } from '@spendwise/shared';
import { Plus, ReceiptText, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { EmptyState, ExpensesSkeleton, SurfaceCard } from '../../src/components/ui';
import {
  formatMonthLabel,
  getCurrentMonthSelection,
  type MonthSelection,
  MonthSwitcher,
} from '../../src/components/ui/MonthSwitcher';
import { useCategories } from '../../src/lib/api/hooks/use-categories';
import { useExpenses } from '../../src/lib/api/hooks/use-expenses';
import { getCategoryVisual } from '../../src/lib/categories/category-meta';
import { formatPaymentMethodLabel, groupExpensesByDate } from '../../src/lib/expenses/date-groups';
import { useSheetStore } from '../../src/store/sheet-store';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

const PAGE_SIZE = 25;

export default function ExpensesScreen() {
  const { colors, isDark } = useTheme();
  const { openAddExpense, openEditExpense } = useSheetStore();

  const [monthSelection, setMonthSelection] = useState<MonthSelection>(() =>
    getCurrentMonthSelection(),
  );
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const { data: categories = [] } = useCategories();
  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories],
  );

  const {
    data: expenses = [],
    isLoading,
    isRefetching,
    refetch,
  } = useExpenses({
    month: monthSelection.month,
    year: monthSelection.year,
    ...(selectedCategory ? { categoryId: selectedCategory } : {}),
  });

  const filteredExpenses = useMemo(() => {
    if (!search.trim()) return expenses;
    const query = search.toLowerCase();
    return expenses.filter((item) => {
      const catName = (categoryNameById.get(item.categoryId) ?? item.categoryId).toLowerCase();
      return item.description.toLowerCase().includes(query) || catName.includes(query);
    });
  }, [expenses, search, categoryNameById]);

  const totalFiltered = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses],
  );

  const visibleExpenses = useMemo(
    () => filteredExpenses.slice(0, visibleLimit),
    [filteredExpenses, visibleLimit],
  );

  const dateSections = useMemo(() => groupExpensesByDate(visibleExpenses), [visibleExpenses]);

  const hasMore = filteredExpenses.length > visibleLimit;
  const hasFilters = Boolean(search.trim() || selectedCategory);

  const handleMonthChange = (next: MonthSelection) => {
    setMonthSelection(next);
    setVisibleLimit(PAGE_SIZE);
  };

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
          <Text style={[styles.title, { color: colors.ink }]}>Expenses</Text>
          <View style={styles.headerControls}>
            <MonthSwitcher value={monthSelection} onChange={handleMonthChange} />
            <TouchableOpacity
              style={[styles.addIconBtn, { backgroundColor: colors.brand }]}
              onPress={openAddExpense}
              accessibilityLabel="Add expense"
            >
              <Plus size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Input */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colors.paper,
              borderColor: colors.line,
            },
          ]}
        >
          <Search size={17} color={colors.inkSoft} />
          <TextInput
            style={[styles.searchInput, { color: colors.ink }]}
            value={search}
            onChangeText={(val) => {
              setSearch(val);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder="Search description or category..."
            placeholderTextColor={colors.inkSoft}
            autoCapitalize="none"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')} accessibilityLabel="Clear search">
              <X size={16} color={colors.inkSoft} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          <TouchableOpacity
            style={[
              styles.filterPill,
              {
                backgroundColor: selectedCategory === null ? colors.brand : colors.paper,
                borderColor: selectedCategory === null ? colors.brand : colors.line,
              },
            ]}
            onPress={() => {
              setSelectedCategory(null);
              setVisibleLimit(PAGE_SIZE);
            }}
          >
            <Text
              style={[
                styles.filterPillText,
                { color: selectedCategory === null ? '#FFFFFF' : colors.inkSoft },
              ]}
            >
              All
            </Text>
          </TouchableOpacity>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isSelected ? colors.brand : colors.paper,
                    borderColor: isSelected ? colors.brand : colors.line,
                  },
                ]}
                onPress={() => {
                  setSelectedCategory(isSelected ? null : cat.id);
                  setVisibleLimit(PAGE_SIZE);
                }}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    { color: isSelected ? '#FFFFFF' : colors.inkSoft },
                  ]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {isLoading ? (
          <ExpensesSkeleton />
        ) : (
          <>
            {/* Compact Month Summary Strip */}
            <View
              style={[
                styles.summaryStrip,
                { backgroundColor: colors.surfaceMint, borderColor: colors.line },
              ]}
            >
              <Text style={[styles.summaryStripLabel, { color: colors.brand }]}>
                {filteredExpenses.length} {filteredExpenses.length === 1 ? 'entry' : 'entries'} in{' '}
                {formatMonthLabel(monthSelection)}
              </Text>
              <Text style={[styles.summaryStripTotal, { color: colors.ink }]}>
                {formatCurrency(totalFiltered)}
              </Text>
            </View>

            {/* Empty State or Date-Grouped Sections */}
            {filteredExpenses.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title={hasFilters ? 'No matching transactions' : 'No expenses this month'}
                description={
                  hasFilters
                    ? 'Try clearing your search or category filter.'
                    : `Log your first expense for ${formatMonthLabel(monthSelection)}.`
                }
                action={
                  hasFilters ? (
                    <TouchableOpacity
                      style={[
                        styles.ctaButton,
                        { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1 },
                      ]}
                      onPress={() => {
                        setSearch('');
                        setSelectedCategory(null);
                      }}
                    >
                      <Text style={[styles.ctaButtonAltText, { color: colors.ink }]}>
                        Clear filters
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.ctaButton, { backgroundColor: colors.brand }]}
                      onPress={openAddExpense}
                    >
                      <Plus size={16} color="#FFFFFF" />
                      <Text style={styles.ctaButtonText}>Log an expense</Text>
                    </TouchableOpacity>
                  )
                }
              />
            ) : (
              <View style={styles.sectionsList}>
                {dateSections.map((section) => (
                  <View key={section.key} style={styles.sectionBlock}>
                    <View style={styles.sectionHeaderRow}>
                      <Text style={[styles.sectionDateLabel, { color: colors.inkSoft }]}>
                        {section.label}
                      </Text>
                      <Text style={[styles.sectionSubtotal, { color: colors.inkSoft }]}>
                        {formatCurrency(section.total)}
                      </Text>
                    </View>

                    <SurfaceCard tone="default" style={styles.sectionCard}>
                      {section.items.map((expense, idx) => {
                        const catLabel =
                          categoryNameById.get(expense.categoryId) ?? expense.categoryId;
                        const visual = getCategoryVisual(catLabel, colors, isDark);
                        const Icon = visual.icon;
                        const isLast = idx === section.items.length - 1;

                        return (
                          <TouchableOpacity
                            key={expense.id}
                            style={[
                              styles.expenseRow,
                              !isLast && {
                                borderBottomWidth: 1,
                                borderBottomColor: colors.line,
                              },
                            ]}
                            onPress={() => openEditExpense(expense)}
                          >
                            <View style={[styles.iconCircle, { backgroundColor: visual.bgColor }]}>
                              <Icon size={17} color={visual.color} />
                            </View>

                            <View style={styles.expenseText}>
                              <Text
                                style={[styles.expenseTitle, { color: colors.ink }]}
                                numberOfLines={1}
                              >
                                {expense.description}
                              </Text>
                              <Text
                                style={[styles.expenseSub, { color: colors.inkSoft }]}
                                numberOfLines={1}
                              >
                                {catLabel} · {formatPaymentMethodLabel(expense.paymentMethod)}
                              </Text>
                            </View>

                            <Text style={[styles.expenseAmount, { color: colors.ink }]}>
                              -{formatCurrency(expense.amount)}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </SurfaceCard>
                  </View>
                ))}

                {hasMore ? (
                  <TouchableOpacity
                    style={[
                      styles.showMoreBtn,
                      { backgroundColor: colors.paper, borderColor: colors.line },
                    ]}
                    onPress={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                  >
                    <Text style={[styles.showMoreText, { color: colors.brand }]}>
                      Show more ({filteredExpenses.length - visibleLimit} remaining)
                    </Text>
                  </TouchableOpacity>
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
  addIconBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radii.xl,
    paddingHorizontal: 14,
    height: 44,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  categoryScroll: {
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.xl,
    borderWidth: 1,
  },
  summaryStripLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  summaryStripTotal: {
    fontSize: 16,
    fontWeight: '800',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.full,
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  ctaButtonAltText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionsList: {
    gap: spacing.md,
  },
  sectionBlock: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sectionDateLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionSubtotal: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionCard: {
    padding: spacing.md,
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseText: {
    flex: 1,
    gap: 2,
  },
  expenseTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  expenseSub: {
    fontSize: 12,
  },
  expenseAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  showMoreBtn: {
    borderWidth: 1,
    borderRadius: radii.xl,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  showMoreText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
