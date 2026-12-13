import { zodResolver } from "@hookform/resolvers/zod";
import { Stack } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";

import { useBudgets } from "../../hooks/useBudgets";
import { useSuggestions } from "../../hooks/useSuggestions";
import { useCategoryStore } from "../../store/useCategoryStore";
import { TransactionPayload } from "../../store/useTransactionStore";
import { colors, spacing } from "../../theme";
import { CategoryType } from "../../types";
import { toISODate } from "../../utils/date";
import { formatMoney, parseMoney } from "../../utils/money";
import { transactionSchema, TransactionFormValues } from "../../validations/schemas";
import { ChipPicker } from "../ChipPicker";
import { HeaderTextButton } from "../HeaderTextButton";
import { Button } from "../ui/Button";
import { DateField } from "../ui/DateField";
import { FormScreen } from "../ui/FormScreen";
import { MoneyField } from "../ui/MoneyField";
import { SegmentedControl } from "../ui/SegmentedControl";
import { TextField } from "../ui/TextField";

interface TransactionFormProps {
  initialValues: TransactionFormValues;
  submitLabel: string;
  onSubmit: (payload: TransactionPayload) => Promise<void>;
  onDelete?: () => void;
}

const QUICK_AMOUNTS = [10_000, 50_000, 100_000, 500_000];

export function TransactionForm({ initialValues, submitLabel, onSubmit, onDelete }: TransactionFormProps) {
  const categories = useCategoryStore((state) => state.data);
  const createCategory = useCategoryStore((state) => state.create);

  const { control, handleSubmit, watch, setValue, formState } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: initialValues
  });

  const suggestions = useSuggestions();
  const type = watch("type");
  const categoryId = watch("categoryId");
  const amountSuggestions = suggestions.amountsFor(categoryId, type);
  const { forCategory } = useBudgets();
  const budget = type === "expense" && categoryId ? forCategory(categoryId) : undefined;
  const amountValue = parseMoney(watch("amount") ?? "");
  // Đang sửa thì khoản này đã nằm trong "đã chi" → không trừ thêm lần nữa.
  const afterThis = budget ? budget.remaining - (onDelete ? 0 : amountValue) : 0;
  const accent = type === "income" ? colors.income : colors.expense;
  const accentSoft = type === "income" ? colors.incomeSoft : colors.expenseSoft;
  const options = categories
    .filter((category) => category.type === type)
    .map((category) => ({ id: category._id, label: category.name }));

  const changeType = (next: CategoryType) => {
    setValue("type", next);
    const current = categories.find((category) => category._id === watch("categoryId"));
    if (current && current.type !== next) {
      setValue("categoryId", "");
    }
  };

  const submit = handleSubmit(async (values) => {
    await onSubmit({
      date: toISODate(values.date),
      categoryId: values.categoryId,
      amount: parseMoney(values.amount),
      note: values.note.trim()
    });
  });

  const saving = formState.isSubmitting;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => <HeaderTextButton title="Lưu" bold loading={saving} onPress={() => void submit()} />
        }}
      />
      <FormScreen>
        <SegmentedControl
          value={type}
          onChange={changeType}
          options={[
            { value: "expense", label: "Khoản chi", activeColor: colors.expense },
            { value: "income", label: "Khoản thu", activeColor: colors.income }
          ]}
        />

        <Controller
          control={control}
          name="categoryId"
          render={({ field, fieldState }) => (
            <ChipPicker
              label="Danh mục"
              options={options}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              accentColor={accent}
              accentSoft={accentSoft}
              emptyText={`Chưa có danh mục ${type === "income" ? "thu" : "chi"}. Thêm mới để bắt đầu.`}
              addLabel="Thêm"
              addPlaceholder={type === "income" ? "Ví dụ: Lương, Thưởng" : "Ví dụ: Ăn uống, Xăng xe"}
              onCreate={async (name) => (await createCategory({ name, type }))._id}
              suggestedIds={suggestions.topCategories[type]}
            />
          )}
        />

        <Controller
          control={control}
          name="amount"
          render={({ field, fieldState }) => (
            <MoneyField
              large
              label="Số tiền"
              color={accent}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              quickAmounts={QUICK_AMOUNTS}
              suggestions={amountSuggestions}
            />
          )}
        />
        {budget ? (
          <View style={[styles.budget, afterThis < 0 && styles.budgetOver]}>
            <Text style={styles.budgetTitle}>
              Ngân sách {budget.fund.name}: đã chi {formatMoney(budget.spent)} / {formatMoney(budget.limit)} đ
            </Text>
            <Text style={[styles.budgetText, afterThis < 0 && styles.budgetTextOver]}>
              {!onDelete && amountValue > 0
                ? afterThis >= 0
                  ? `Sau khoản này còn ${formatMoney(afterThis)} đ cho tháng này`
                  : `Khoản này sẽ vượt ngân sách ${formatMoney(-afterThis)} đ`
                : budget.remaining >= 0
                  ? `Còn ${formatMoney(budget.remaining)} đ cho tháng này`
                  : `Đã vượt ${formatMoney(-budget.remaining)} đ`}
            </Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="date"
          render={({ field, fieldState }) => (
            <DateField label="Ngày" value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />

        <Controller
          control={control}
          name="note"
          render={({ field, fieldState }) => (
            <TextField
              label="Ghi chú"
              multiline
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder="Nội dung giao dịch (không bắt buộc)"
              error={fieldState.error?.message}
            />
          )}
        />

        <View style={styles.actions}>
          <Button title={submitLabel} icon="checkmark-circle" loading={saving} onPress={() => void submit()} />
          {onDelete ? <Button title="Xóa giao dịch" icon="trash-outline" variant="dangerTinted" onPress={onDelete} /> : null}
        </View>
      </FormScreen>
    </>
  );
}

const styles = StyleSheet.create({
  budget: {
    backgroundColor: colors.incomeSoft,
    borderRadius: 12,
    gap: 2,
    marginTop: -spacing.sm,
    padding: spacing.md
  },
  budgetOver: {
    backgroundColor: colors.expenseSoft
  },
  budgetTitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "600"
  },
  budgetText: {
    color: colors.income,
    fontSize: 14,
    fontWeight: "700"
  },
  budgetTextOver: {
    color: colors.expense
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm
  }
});
