import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { KeyboardAwareScrollView } from "@/src/components/KeyboardAwareScrollView";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
import { categoryTypeLabel } from "@/src/utils/labels";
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
      showSuccess("Đã cập nhật danh mục");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể cập nhật danh mục");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xóa danh mục", "Bạn có chắc muốn xóa danh mục này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Đã xóa danh mục");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Không thể xóa danh mục")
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
        <Text style={styles.emptyText}>Không tìm thấy danh mục cần sửa.</Text>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Sửa danh mục" subtitle="Cập nhật tên và loại danh mục tùy chỉnh" />

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <AppInput
            label="Tên danh mục"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            error={formState.errors.name?.message as string | undefined}
          />
        )}
      />

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Loại danh mục</Text>
        <View style={styles.optionRow}>
          <AppButton
            title={categoryTypeLabel.income}
            icon="arrow-down-circle-outline"
            variant={selectedType === "income" ? "primary" : "secondary"}
            onPress={() => setValue("type", "income")}
            style={styles.optionButton}
          />
          <AppButton
            title={categoryTypeLabel.expense}
            icon="arrow-up-circle-outline"
            variant={selectedType === "expense" ? "primary" : "secondary"}
            onPress={() => setValue("type", "expense")}
            style={styles.optionButton}
          />
        </View>
      </View>

      <AppButton
        title="Cập nhật"
        icon="checkmark-circle-outline"
        onPress={onSubmit}
        disabled={formState.isSubmitting}
      />
      <AppButton title="Xóa danh mục" icon="trash-outline" variant="danger" onPress={onDelete} />
    </KeyboardAwareScrollView>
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
