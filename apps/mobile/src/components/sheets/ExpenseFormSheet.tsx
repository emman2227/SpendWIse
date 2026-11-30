import { PAYMENT_METHODS, type PaymentMethod } from '@spendwise/shared';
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

import { useCategories } from '../../lib/api/hooks/use-categories';
import {
  useCreateExpense,
  useDeleteExpense,
  useUpdateExpense,
} from '../../lib/api/hooks/use-expenses';
import { getCategoryVisual } from '../../lib/categories/category-meta';
import { formatPaymentMethodLabel } from '../../lib/expenses/date-groups';
import { useSheetStore } from '../../store/sheet-store';
import { radii, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';
import { BottomSheet } from '../ui/BottomSheet';
import { SheetErrorBanner } from './SheetErrorBanner';

type DatePreset = 'today' | 'yesterday' | 'original';

const toIsoWithLocalOffset = (date: Date): string => {
  const offsetMin = -date.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMin);
  const hh = String(Math.floor(absOffset / 60)).padStart(2, '0');
  const mm = String(absOffset % 60).padStart(2, '0');
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${sign}${hh}:${mm}`
  );
};

export const ExpenseFormSheet = () => {
  const { colors, isDark } = useTheme();
  const { expenseSheetOpen, editingExpense, closeExpenseSheet } = useSheetStore();
  const { data: categories = [] } = useCategories();
  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();

  const [amountText, setAmountText] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('e_wallet');
  const [datePreset, setDatePreset] = useState<DatePreset>('today');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isEditing = Boolean(editingExpense);
  const isSubmitting =
    createExpense.isPending || updateExpense.isPending || deleteExpense.isPending;

  useEffect(() => {
    if (!expenseSheetOpen) return;
    setErrorMessage(null);

    if (editingExpense) {
      setAmountText(String(editingExpense.amount));
      setDescription(editingExpense.description);
      setCategoryId(editingExpense.categoryId);
      const validMethod = PAYMENT_METHODS.includes(editingExpense.paymentMethod as PaymentMethod)
        ? (editingExpense.paymentMethod as PaymentMethod)
        : 'e_wallet';
      setPaymentMethod(validMethod);
      setDatePreset('original');
      setNotes(editingExpense.notes ?? '');
    } else {
      setAmountText('');
      setDescription('');
      setCategoryId(categories[0]?.id ?? '');
      setPaymentMethod('e_wallet');
      setDatePreset('today');
      setNotes('');
    }
  }, [expenseSheetOpen, editingExpense, categories]);

  useEffect(() => {
    const firstCategory = categories[0];
    if (expenseSheetOpen && !isEditing && !categoryId && firstCategory) {
      setCategoryId(firstCategory.id);
    }
  }, [expenseSheetOpen, isEditing, categoryId, categories]);

  const resolveDateIso = (): string => {
    if (datePreset === 'original' && editingExpense?.date) {
      return editingExpense.date;
    }
    const target = new Date();
    if (datePreset === 'yesterday') {
      target.setDate(target.getDate() - 1);
    }
    return toIsoWithLocalOffset(target);
  };

  const handleSubmit = async () => {
    setErrorMessage(null);

    const parsedAmount = Number.parseFloat(amountText.replace(/,/g, '.'));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage('Enter a valid amount greater than 0.');
      return;
    }

    const trimmedDesc = description.trim();
    if (trimmedDesc.length < 2) {
      setErrorMessage('Enter a short description (at least 2 characters).');
      return;
    }

    if (!categoryId) {
      setErrorMessage('Select a category.');
      return;
    }

    const trimmedNotes = notes.trim();
    const payload = {
      amount: parsedAmount,
      categoryId,
      description: trimmedDesc,
      paymentMethod,
      date: resolveDateIso(),
      ...(trimmedNotes ? { notes: trimmedNotes } : {}),
    };

    try {
      if (editingExpense) {
        await updateExpense.mutateAsync({
          expenseId: editingExpense.id,
          payload,
        });
      } else {
        await createExpense.mutateAsync(payload);
      }
      closeExpenseSheet();
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save expense. Your entries are preserved — please retry.';
      setErrorMessage(msg);
    }
  };

  const handleDelete = () => {
    if (!editingExpense) return;
    Alert.alert('Delete Expense', `Remove "${editingExpense.description}" from your ledger?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setErrorMessage(null);
            try {
              await deleteExpense.mutateAsync(editingExpense.id);
              closeExpenseSheet();
            } catch (err) {
              const msg =
                err instanceof Error && err.message
                  ? err.message
                  : 'Failed to delete expense. Please try again.';
              setErrorMessage(msg);
            }
          })();
        },
      },
    ]);
  };

  return (
    <BottomSheet
      visible={expenseSheetOpen}
      onClose={isSubmitting ? () => {} : closeExpenseSheet}
      title={isEditing ? 'Edit Expense' : 'Quick Add Expense'}
      subtitle={isEditing ? 'Update details or remove entry' : 'Log a transaction in seconds'}
    >
      {/* Inline Error + Retry Banner (preserves user inputs) */}
      {errorMessage ? (
        <SheetErrorBanner
          message={errorMessage}
          onRetry={() => void handleSubmit()}
          disabled={isSubmitting}
        />
      ) : null}

      {/* Amount-First Hero Input */}
      <View
        style={[
          styles.amountBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.line,
          },
        ]}
      >
        <Text style={[styles.amountLabel, { color: colors.inkSoft }]}>AMOUNT</Text>
        <View style={styles.amountInputRow}>
          <Text style={[styles.currencySign, { color: colors.brand }]}>$</Text>
          <TextInput
            style={[styles.amountInput, { color: colors.ink }]}
            value={amountText}
            onChangeText={setAmountText}
            placeholder="0.00"
            placeholderTextColor={colors.inkSoft}
            keyboardType="decimal-pad"
            autoFocus={!isEditing}
            editable={!isSubmitting}
          />
        </View>
      </View>

      {/* Description */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: colors.inkSoft }]}>What was it for?</Text>
        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: colors.bg,
              borderColor: colors.line,
              color: colors.ink,
            },
          ]}
          value={description}
          onChangeText={setDescription}
          placeholder="e.g., Coffee, Groceries, Grab ride"
          placeholderTextColor={colors.inkSoft}
          editable={!isSubmitting}
        />
      </View>

      {/* Category Chips */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: colors.inkSoft }]}>Category</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {categories.map((cat) => {
            const isSelected = categoryId === cat.id;
            const visual = getCategoryVisual(cat.name, colors, isDark);
            const Icon = visual.icon;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected ? colors.brand : colors.bg,
                    borderColor: isSelected ? colors.brand : colors.line,
                  },
                ]}
                onPress={() => setCategoryId(cat.id)}
                disabled={isSubmitting}
              >
                <Icon size={14} color={isSelected ? '#FFFFFF' : visual.color} />
                <Text style={[styles.chipText, { color: isSelected ? '#FFFFFF' : colors.ink }]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Date & Payment Method */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: colors.inkSoft }]}>When</Text>
        <View style={styles.inlineRow}>
          {isEditing ? (
            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor: datePreset === 'original' ? colors.brand : colors.bg,
                  borderColor: datePreset === 'original' ? colors.brand : colors.line,
                },
              ]}
              onPress={() => setDatePreset('original')}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: datePreset === 'original' ? '#FFFFFF' : colors.ink },
                ]}
              >
                Keep Date
              </Text>
            </TouchableOpacity>
          ) : null}
          {(['today', 'yesterday'] as const).map((preset) => {
            const active = datePreset === preset;
            return (
              <TouchableOpacity
                key={preset}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.brand : colors.bg,
                    borderColor: active ? colors.brand : colors.line,
                  },
                ]}
                onPress={() => setDatePreset(preset)}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.ink }]}>
                  {preset === 'today' ? 'Today' : 'Yesterday'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: colors.inkSoft }]}>Payment Method</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {PAYMENT_METHODS.map((method) => {
            const active = paymentMethod === method;
            return (
              <TouchableOpacity
                key={method}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.brand : colors.bg,
                    borderColor: active ? colors.brand : colors.line,
                  },
                ]}
                onPress={() => setPaymentMethod(method)}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.ink }]}>
                  {formatPaymentMethodLabel(method)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Optional Notes */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.fieldLabel, { color: colors.inkSoft }]}>Notes (optional)</Text>
        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: colors.bg,
              borderColor: colors.line,
              color: colors.ink,
            },
          ]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Add extra context..."
          placeholderTextColor={colors.inkSoft}
          editable={!isSubmitting}
        />
      </View>

      {/* Actions */}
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
            accessibilityLabel="Delete expense"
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
              <Text style={styles.submitText}>{isEditing ? 'Save Changes' : 'Add Expense'}</Text>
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
  textInput: {
    borderWidth: 1,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  chipsScroll: {
    gap: 8,
  },
  inlineRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
