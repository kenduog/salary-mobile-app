import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { DatePickerField } from "@/src/components/DatePickerField";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useDebtPersons } from "@/src/hooks/useDebtPersons";
import { useDebts } from "@/src/hooks/useDebts";
import { toISODate } from "@/src/utils/date";
import { debtRoleLabel } from "@/src/utils/labels";
import { showError, showSuccess } from "@/src/utils/toast";
import { debtSchema } from "@/src/validations/debt.schema";

export default function DebtDetailScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data: persons } = useDebtPersons();
  const { data, loading, updateItem, removeItem } = useDebts();
  const personItems = Array.isArray(persons) ? persons : [];
  const debtItems = Array.isArray(data) ? data : [];
  const item = debtItems.find((entry) => entry._id === id);

  const { control, handleSubmit, watch, setValue, reset, formState } = useForm<any>({
    resolver: zodResolver(debtSchema),
    defaultValues: {
      personId: "",
      role: "debtor",
      amount: "",
      debtDate: "",
      note: ""
    }
  });

  useEffect(() => {
    if (item) {
      reset({
        personId: item.personId._id,
        role: item.role,
        amount: String(item.amount),
        debtDate: toISODate(item.debtDate),
        note: item.note || ""
      });
    }
  }, [item, reset]);

  const selectedPerson = watch("personId");
  const selectedRole = watch("role");

  const onSubmit = handleSubmit(async (values) => {
    if (!id) {
      return;
    }

    try {
      await updateItem(id, {
        ...values,
        amount: Number(values.amount)
      });
      showSuccess("Đã cập nhật công nợ");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể cập nhật công nợ");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xóa công nợ", "Bạn có chắc muốn xóa công nợ này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Đã xóa công nợ");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Không thể xóa công nợ")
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
        <Text style={styles.emptyText}>Không tìm thấy công nợ cần sửa.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Sửa công nợ"
        subtitle="Cập nhật vai trò, người, ngày và số tiền công nợ"
      />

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
          {personItems.map((person) => (
            <AppButton
              key={person._id}
              title={person.name}
              variant={selectedPerson === person._id ? "primary" : "secondary"}
              onPress={() => setValue("personId", person._id)}
            />
          ))}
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
        title="Cập nhật"
        icon="checkmark-circle-outline"
        onPress={onSubmit}
        disabled={formState.isSubmitting}
      />
      <AppButton title="Xóa công nợ" icon="trash-outline" variant="danger" onPress={onDelete} />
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
