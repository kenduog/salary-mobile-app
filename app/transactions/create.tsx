import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
import { useTransactions } from "@/src/hooks/useTransactions";
import { getCurrentMonthYear, getTodayISODate } from "@/src/utils/date";
import { showError, showSuccess } from "@/src/utils/toast";
import { transactionSchema } from "@/src/validations/transaction.schema";

export default function CreateTransactionScreen() {
  const current = getCurrentMonthYear();
  const { data: categories } = useCategories();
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
      showSuccess("Da tao giao dich");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the tao giao dich");
    }
  });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Them giao dich" subtitle="Nhap thu chi moi cho thang hien tai" />

      <Controller
        control={control}
        name="date"
        render={({ field }) => (
          <AppInput
            label="Ngay"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            placeholder="YYYY-MM-DD"
            error={formState.errors.date?.message as string | undefined}
          />
        )}
      />

      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <AppInput
            label="So tien"
            keyboardType="numeric"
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
            label="Ghi chu"
            multiline
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            placeholder="Noi dung giao dich"
          />
        )}
      />

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Danh muc</Text>
        {formState.errors.categoryId?.message ? (
          <Text style={styles.error}>{formState.errors.categoryId.message as string}</Text>
        ) : null}
        <View style={styles.optionList}>
          {categoryItems.length ? (
            categoryItems.map((item) => (
              <AppButton
                key={item._id}
                title={`${item.name} (${item.type})`}
                variant={selectedCategory === item._id ? "primary" : "secondary"}
                onPress={() => setValue("categoryId", item._id)}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>Chua co danh muc. Vao Cau hinh de tao truoc.</Text>
          )}
        </View>
      </View>

      <AppButton title="Luu giao dich" onPress={onSubmit} disabled={formState.isSubmitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  optionWrap: {
    gap: 8
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600"
  },
  optionList: {
    gap: 10
  },
  error: {
    color: colors.danger,
    fontSize: 13
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14
  }
});
