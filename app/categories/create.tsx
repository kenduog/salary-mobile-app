import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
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
      showSuccess("Da tao danh muc");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the tao danh muc");
    }
  });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Them loai thu chi" subtitle="Tao danh muc moi cho giao dich" />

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
            placeholder="Vi du: Luong, An uong"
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

      <AppButton title="Luu danh muc" onPress={onSubmit} disabled={formState.isSubmitting} />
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
  }
});
