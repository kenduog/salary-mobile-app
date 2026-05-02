import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { DatePickerField } from "@/src/components/DatePickerField";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useDebtPersons } from "@/src/hooks/useDebtPersons";
import { useDebts } from "@/src/hooks/useDebts";
import { getTodayISODate } from "@/src/utils/date";
import { debtRoleLabel } from "@/src/utils/labels";
import { showError, showSuccess } from "@/src/utils/toast";
import { debtSchema } from "@/src/validations/debt.schema";

export default function CreateDebtScreen() {
  const { data: persons } = useDebtPersons();
  const { createItem } = useDebts();
  const personItems = Array.isArray(persons) ? persons : [];
  const { control, handleSubmit, watch, setValue, formState } = useForm<any>({
    resolver: zodResolver(debtSchema),
    defaultValues: {
      personId: "",
      role: "debtor",
      amount: "",
      debtDate: getTodayISODate(),
      note: ""
    }
  });

  const selectedPerson = watch("personId");
  const selectedRole = watch("role");

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createItem({
        ...values,
        amount: Number(values.amount)
      });
      showSuccess("Đã tạo công nợ");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể tạo công nợ");
    }
  });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Thêm công nợ" subtitle="Nhập thông tin nợ phải thu hoặc phải trả" />

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Vai trò</Text>
        <View style={styles.optionRow}>
          <AppButton
            title={debtRoleLabel.debtor}
            variant={selectedRole === "debtor" ? "primary" : "secondary"}
            onPress={() => setValue("role", "debtor")}
            style={styles.optionButton}
          />
          <AppButton
            title={debtRoleLabel.creditor}
            variant={selectedRole === "creditor" ? "primary" : "secondary"}
            onPress={() => setValue("role", "creditor")}
            style={styles.optionButton}
          />
        </View>
      </View>

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Người công nợ</Text>
        {formState.errors.personId?.message ? (
          <Text style={styles.error}>{formState.errors.personId.message as string}</Text>
        ) : null}
        <View style={styles.optionList}>
          {personItems.length ? (
            personItems.map((person) => (
              <AppButton
                key={person._id}
                title={person.name}
                variant={selectedPerson === person._id ? "primary" : "secondary"}
                onPress={() => setValue("personId", person._id)}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>Chưa có người công nợ. Vào Cấu hình để tạo trước.</Text>
          )}
        </View>
      </View>

      <Controller
        control={control}
        name="debtDate"
        render={({ field }) => (
          <DatePickerField
            label="Ngày"
            value={field.value}
            onChange={field.onChange}
            error={formState.errors.debtDate?.message as string | undefined}
          />
        )}
      />

      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <AppInput
            label="Số tiền"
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
            label="Ghi chú"
            multiline
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
          />
        )}
      />

      <AppButton
        title="Lưu công nợ"
        icon="checkmark-circle-outline"
        onPress={onSubmit}
        disabled={formState.isSubmitting}
      />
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
  optionRow: {
    flexDirection: "row",
    gap: 12
  },
  optionButton: {
    flex: 1
  },
  optionList: {
    gap: 10
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600"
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
