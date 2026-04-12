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
import { showError, showSuccess } from "@/src/utils/toast";
import { categorySchema } from "@/src/validations/category.schema";

export default function CategoryDetailScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data, loading, updateItem, removeItem } = useCategories();
  const categoryItems = Array.isArray(data) ? data : [];
  const item = categoryItems.find((entry) => entry._id === id);

  const { control, handleSubmit, watch, setValue, reset, formState } = useForm<any>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      type: "expense"
    }
  });

  useEffect(() => {
    if (item) {
      reset({
        name: item.name,
        type: item.type
      });
    }
  }, [item, reset]);

  const selectedType = watch("type");

  const onSubmit = handleSubmit(async (values) => {
    if (!id) {
      return;
    }

    try {
      await updateItem(id, values);
      showSuccess("Da cap nhat danh muc");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the cap nhat danh muc");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xoa danh muc", "Ban co chac muon xoa danh muc nay?", [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Da xoa danh muc");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Khong the xoa danh muc")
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
        <Text style={styles.emptyText}>Khong tim thay danh muc can sua.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Sua loai thu chi" subtitle="Cap nhat ten va loai danh muc" />

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <AppInput
            label="Ten danh muc"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            error={formState.errors.name?.message as string | undefined}
          />
        )}
      />

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Loai</Text>
        <View style={styles.optionRow}>
          <AppButton
            title="Income"
            variant={selectedType === "income" ? "primary" : "secondary"}
            onPress={() => setValue("type", "income")}
            style={styles.optionButton}
          />
          <AppButton
            title="Expense"
            variant={selectedType === "expense" ? "primary" : "secondary"}
            onPress={() => setValue("type", "expense")}
            style={styles.optionButton}
          />
        </View>
      </View>

      <AppButton title="Cap nhat" onPress={onSubmit} disabled={formState.isSubmitting} />
      <AppButton title="Xoa danh muc" variant="danger" onPress={onDelete} />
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
  optionRow: {
    flexDirection: "row",
    gap: 12
  },
  optionButton: {
    flex: 1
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
