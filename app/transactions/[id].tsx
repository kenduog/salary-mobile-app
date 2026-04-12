import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
import { useTransactions } from "@/src/hooks/useTransactions";
import { getCurrentMonthYear } from "@/src/utils/date";
import { showError, showSuccess } from "@/src/utils/toast";
import { transactionSchema } from "@/src/validations/transaction.schema";

export default function TransactionDetailScreen() {
  const current = getCurrentMonthYear();
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data: categories } = useCategories();
  const { data, loading, updateItem, removeItem } = useTransactions(current.month, current.year);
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
        date: item.date?.slice(0, 10),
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
      showSuccess("Da cap nhat giao dich");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the cap nhat giao dich");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xoa giao dich", "Ban co chac muon xoa giao dich nay?", [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Da xoa giao dich");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Khong the xoa giao dich")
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
        <Text style={styles.emptyText}>Khong tim thay giao dich can sua.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Sua giao dich" subtitle="Cap nhat danh muc, so tien va ngay giao dich" />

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
          />
        )}
      />

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Danh muc</Text>
        {formState.errors.categoryId?.message ? (
          <Text style={styles.error}>{formState.errors.categoryId.message as string}</Text>
        ) : null}
        <View style={styles.optionList}>
          {categoryItems.map((category) => (
            <AppButton
              key={category._id}
              title={`${category.name} (${category.type})`}
              variant={selectedCategory === category._id ? "primary" : "secondary"}
              onPress={() => setValue("categoryId", category._id)}
            />
          ))}
        </View>
      </View>

      <AppButton title="Cap nhat" onPress={onSubmit} disabled={formState.isSubmitting} />
      <AppButton title="Xoa giao dich" variant="danger" onPress={onDelete} />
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
