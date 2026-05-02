import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { StyleSheet } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { KeyboardAwareScrollView } from "@/src/components/KeyboardAwareScrollView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { useDebtPersons } from "@/src/hooks/useDebtPersons";
import { showError, showSuccess } from "@/src/utils/toast";
import { debtPersonSchema } from "@/src/validations/debtPerson.schema";

export default function CreateDebtPersonScreen() {
  const { createItem } = useDebtPersons();
  const { control, handleSubmit, formState } = useForm<any>({
    resolver: zodResolver(debtPersonSchema),
    defaultValues: {
      name: ""
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createItem(values);
      showSuccess("Đã tạo người công nợ");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể tạo người công nợ");
    }
  });

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Thêm người công nợ" subtitle="Tạo người mới để gắn vào phiếu công nợ" />

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <AppInput
            label="Tên người"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            error={formState.errors.name?.message as string | undefined}
            placeholder="Ví dụ: Anh Nam, Chị Hoa"
          />
        )}
      />

      <AppButton
        title="Lưu người"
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
