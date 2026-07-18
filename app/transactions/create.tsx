import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { StyleSheet } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { CategorySelect } from "@/src/components/CategorySelect";
import { MoneyInput } from "@/src/components/MoneyInput";
import { DatePickerField } from "@/src/components/DatePickerField";
import { KeyboardAwareScrollView } from "@/src/components/KeyboardAwareScrollView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { useCategories } from "@/src/hooks/useCategories";
import { useTransactions } from "@/src/hooks/useTransactions";
import { getCurrentMonthYear, getTodayISODate } from "@/src/utils/date";
import { showError, showSuccess } from "@/src/utils/toast";
import { transactionSchema } from "@/src/validations/transaction.schema";

export default function CreateTransactionScreen() {
  const current = getCurrentMonthYear();
  const { data: categories, createItem: createCategory } = useCategories();
  const { createItem } = useTransactions(current.month, current.year);
  const categoryItems = Array.isArray(categories) ? categories : [];

  const { control, handleSubmit, watch, setValue, formState } = useForm<any>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      date: getTodayISODate(),
      categoryId: "",
      amount: "",
      note: ""
    }
  });

  const selectedCategory = watch("categoryId");

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createItem({
        ...values,
        amount: Number(values.amount)
      });
      showSuccess("Đã tạo giao dịch");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể tạo giao dịch");
    }
  });

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Thêm giao dịch" subtitle="Nhập khoản thu chi mới cho tháng hiện tại" />

      <Controller
        control={control}
        name="date"
        render={({ field }) => (
          <DatePickerField
            label="Ngày"
            value={field.value}
            onChange={field.onChange}
            error={formState.errors.date?.message as string | undefined}
          />
        )}
      />

      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <MoneyInput
            label="Số tiền"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={String(field.value ?? "")}
            placeholder="0"
            error={formState.errors.amount?.message as string | undefined}
          />
        )}
      />

      <Controller
        control={control}
        name="note"
        render={({ field }) => (
          <AppInput
            label="Ghi chú"
            multiline
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            placeholder="Nội dung giao dịch"
          />
        )}
      />

      <CategorySelect
        value={selectedCategory}
        categories={categoryItems}
        error={formState.errors.categoryId?.message as string | undefined}
        onChange={(categoryId) => setValue("categoryId", categoryId, { shouldValidate: true })}
        onCreate={createCategory}
      />

      <AppButton
        title="Lưu giao dịch"
        icon="checkmark-circle-outline"
        onPress={onSubmit}
        disabled={formState.isSubmitting}
      />
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  }
});
