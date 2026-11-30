import { Check, Trash2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useDeleteBudget, useUpsertBudget } from '../../lib/api/hooks/use-budgets';
import { useCategories } from '../../lib/api/hooks/use-categories';
import { getCategoryVisual } from '../../lib/categories/category-meta';
import { useSheetStore } from '../../store/sheet-store';
import { radii, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';
import { BottomSheet } from '../ui/BottomSheet';
import { formatMonthLabel } from '../ui/MonthSwitcher';
import { SheetErrorBanner } from './SheetErrorBanner';

export const BudgetFormSheet = () => {
  const { colors, isDark } = useTheme();
  const { budgetSheetOpen, editingBudget, budgetMonth, budgetYear, closeBudgetSheet } =
    useSheetStore();
  const { data: categories = [] } = useCategories();
  const upsertBudget = useUpsertBudget();
  const deleteBudget = useDeleteBudget();

  const [categoryId, setCategoryId] = useState('');
  const [limitText, setLimitText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isEditing = Boolean(editingBudget);
  const isSubmitting = upsertBudget.isPending || deleteBudget.isPending;

  useEffect(() => {
    if (!budgetSheetOpen) return;
    setErrorMessage(null);
    if (editingBudget) {
      setCategoryId(editingBudget.categoryId);
      setLimitText(String(editingBudget.limitAmount));
    } else {
      setCategoryId(categories[0]?.id ?? '');
      setLimitText('');
    }
  }, [budgetSheetOpen, editingBudget, categories]);

  useEffect(() => {
    const firstCategory = categories[0];
    if (budgetSheetOpen && !isEditing && !categoryId && firstCategory) {
      setCategoryId(firstCategory.id);
    }
  }, [budgetSheetOpen, isEditing, categoryId, categories]);

  const handleSubmit = async () => {
    setErrorMessage(null);
    const parsedLimit = Number.parseFloat(limitText.replace(/,/g, '.'));
    if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      setErrorMessage('Enter a monthly limit greater than 0.');
      return;
    }

    if (!categoryId) {
      setErrorMessage('Select a category.');
      return;
    }

    try {
      await upsertBudget.mutateAsync({
        categoryId,
        limitAmount: parsedLimit,
        month: budgetMonth,
        year: budgetYear,
      });
      closeBudgetSheet();
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save budget. Your input is preserved — please retry.';
      setErrorMessage(msg);
    }
  };

  const handleDelete = () => {
    if (!editingBudget) return;
    Alert.alert(
      'Remove Budget',
      `Remove the ${editingBudget.categoryName ?? editingBudget.categoryId} limit for ${formatMonthLabel({ month: budgetMonth, year: budgetYear })}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setErrorMessage(null);
              try {
                await deleteBudget.mutateAsync(editingBudget.id);
                closeBudgetSheet();
              } catch (err) {
                const msg =
                  err instanceof Error && err.message
                    ? err.message
                    : 'Could not delete budget. Please try again.';
                setErrorMessage(msg);
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <BottomSheet
      visible={budgetSheetOpen}
      onClose={isSubmitting ? () => {} : closeBudgetSheet}
      title={isEditing ? 'Edit Category Limit' : 'Set Category Budget'}
      subtitle={`Applies to ${formatMonthLabel({ month: budgetMonth, year: budgetYear })}`}
    >
      {errorMessage ? (
        <SheetErrorBanner
          message={errorMessage}
          onRetry={() => void handleSubmit()}
          disabled={isSubmitting}
        />
      ) : null}

      <View
        style={[
          styles.amountBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.line,
          },
        ]}
      >
        <Text style={[styles.amountLabel, { color: colors.inkSoft }]}>MONTHLY CAP</Text>
        <View style={styles.amountInputRow}>
          <Text style={[styles.currencySign, { color: colors.brand }]}>$</Text>
          <TextInput
            style={[styles.amountInput, { color: colors.ink }]}
            value={limitText}
            onChangeText={setLimitText}
            placeholder="0.00"
            placeholderTextColor={colors.inkSoft}
            keyboardType="decimal-pad"
            autoFocus
            editable={!isSubmitting}
          />
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: colors.inkSoft }]}>Category</Text>
        {isEditing && editingBudget ? (
          <View
            style={[
              styles.lockedCategory,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.line },
            ]}
          >
            <Text style={[styles.lockedCategoryText, { color: colors.ink }]}>
              {editingBudget.categoryName ?? editingBudget.categoryId}
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {categories.map((cat) => {
              const active = categoryId === cat.id;
              const visual = getCategoryVisual(cat.name, colors, isDark);
              const Icon = visual.icon;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.brand : colors.bg,
                      borderColor: active ? colors.brand : colors.line,
                    },
                  ]}
                  onPress={() => setCategoryId(cat.id)}
                  disabled={isSubmitting}
                >
                  <Icon size={14} color={active ? '#FFFFFF' : visual.color} />
                  <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.ink }]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>

      <View style={styles.actionRow}>
        {isEditing ? (
          <TouchableOpacity
            style={[
              styles.deleteBtn,
              {
                backgroundColor: isDark ? 'rgba(226, 99, 77, 0.14)' : '#FEE2E2',
                borderColor: isDark ? 'rgba(226, 99, 77, 0.35)' : '#FCA5A5',
              },
            ]}
            onPress={handleDelete}
            disabled={isSubmitting}
            accessibilityLabel="Delete budget"
          >
            <Trash2 size={18} color={colors.danger} />
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: colors.brand },
            isSubmitting && styles.disabledBtn,
          ]}
          onPress={() => void handleSubmit()}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <View style={styles.submitContent}>
              <Check size={18} color="#FFFFFF" />
              <Text style={styles.submitText}>{isEditing ? 'Update Budget' : 'Save Budget'}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  amountBox: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  amountLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  currencySign: {
    fontSize: 28,
    fontWeight: '800',
  },
  amountInput: {
    fontSize: 36,
    fontWeight: '800',
    minWidth: 110,
    textAlign: 'center',
    paddingVertical: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  lockedCategory: {
    borderWidth: 1,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  lockedCategoryText: {
    fontSize: 15,
    fontWeight: '700',
  },
  chipsScroll: {
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: spacing.xs,
  },
  deleteBtn: {
    width: 50,
    height: 50,
    borderRadius: radii.xl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    flex: 1,
    height: 50,
    borderRadius: radii.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  submitContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
