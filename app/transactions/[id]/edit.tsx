import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { CategorySelect } from "@/src/components/CategorySelect";
import { DatePickerField } from "@/src/components/DatePickerField";
import { KeyboardAwareScrollView } from "@/src/components/KeyboardAwareScrollView";
import { LoadingView } from "@/src/components/LoadingView";
import { MoneyInput } from "@/src/components/MoneyInput";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
import { useTransactions } from "@/src/hooks/useTransactions";
import { getCurrentMonthYear, toISODate } from "@/src/utils/date";
import { showError, showSuccess } from "@/src/utils/toast";
import { transactionSchema } from "@/src/validations/transaction.schema";

export default function TransactionEditScreen() {
  const current = getCurrentMonthYear();
  const params = useLocalSearchParams<{
    id: string | string[];
    month?: string | string[];
    year?: string | string[];
  }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const monthParam = Array.isArray(params.month) ? params.month[0] : params.month;
  const yearParam = Array.isArray(params.year) ? params.year[0] : params.year;
  const month = Number(monthParam) || current.month;
  const year = Number(yearParam) || current.year;
  const { data: categories, createItem: createCategory } = useCategories();
  const { data, loading, updateItem, removeItem } = useTransactions(month, year);
  const categoryItems = Array.isArray(categories) ? categories : [];
  const transactionItems = Array.isArray(data) ? data : [];
  const item = transactionItems.find((entry) => entry._id === id);

  const { control, handleSubmit, watch, setValue, reset, formState } = useForm<any>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      date: "",
      categoryId: "",
      amount: "",
      note: ""
    }
  });

  useEffect(() => {
    if (item) {
      reset({
        date: toISODate(item.date),
        categoryId: item.categoryId._id,
        amount: String(item.amount),
        note: item.note || ""
      });
    }
  }, [item, reset]);

  const selectedCategory = watch("categoryId");

  const onSubmit = handleSubmit(async (values) => {
    if (!id) {
      return;
    }

    try {
      await updateItem(id, {
        ...values,
        amount: Number(values.amount)
      });
      showSuccess("Đã cập nhật giao dịch");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể cập nhật giao dịch");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xóa giao dịch", "Bạn có chắc muốn xóa giao dịch này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Đã xóa giao dịch");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Không thể xóa giao dịch")
            );
        }
      }
    ]);
  };

  if (loading && !item) {
    return <LoadingView />;
  }

  if (!item) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>Không tìm thấy giao dịch cần sửa.</Text>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Sửa giao dịch" subtitle="Cập nhật danh mục, số tiền và ngày giao dịch" />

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
        title="Cập nhật"
        icon="checkmark-circle-outline"
        onPress={onSubmit}
        disabled={formState.isSubmitting}
      />
      <AppButton title="Xóa giao dịch" icon="trash-outline" variant="danger" onPress={onDelete} />
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  emptyWrap: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  emptyText: {
    color: colors.muted
  }
});
