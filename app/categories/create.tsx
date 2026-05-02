import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { KeyboardAwareScrollView } from "@/src/components/KeyboardAwareScrollView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
import { categoryTypeLabel } from "@/src/utils/labels";
import { showError, showSuccess } from "@/src/utils/toast";
import { categorySchema } from "@/src/validations/category.schema";

export default function CreateCategoryScreen() {
  const { createItem } = useCategories();
  const { control, handleSubmit, watch, setValue, formState } = useForm<any>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      type: "expense"
    }
  });

  const selectedType = watch("type");

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createItem(values);
      showSuccess("Đã tạo danh mục");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể tạo danh mục");
    }
  });

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Thêm danh mục" subtitle="Tạo danh mục tùy chỉnh cho giao dịch" />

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
            placeholder="Ví dụ: Lương, Ăn uống"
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
        title="Lưu danh mục"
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
  }
});
