import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { ScrollView, StyleSheet } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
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
      showSuccess("Da tao nguoi cong no");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the tao nguoi cong no");
    }
  });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Them nguoi cong no" subtitle="Tao nguoi moi de gan vao phieu cong no" />

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <AppInput
            label="Ten nguoi"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            error={formState.errors.name?.message as string | undefined}
            placeholder="Vi du: Anh Nam, Chi Hoa"
          />
        )}
      />

      <AppButton title="Luu nguoi" onPress={onSubmit} disabled={formState.isSubmitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  }
});
