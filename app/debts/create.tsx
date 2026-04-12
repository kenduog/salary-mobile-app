import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppInput } from "@/src/components/AppInput";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useDebtPersons } from "@/src/hooks/useDebtPersons";
import { useDebts } from "@/src/hooks/useDebts";
import { getTodayISODate } from "@/src/utils/date";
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
      showSuccess("Da tao cong no");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the tao cong no");
    }
  });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Them cong no" subtitle="Nhap thong tin no phai thu hoac phai tra" />

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Vai tro</Text>
        <View style={styles.optionRow}>
          <AppButton
            title="Debtor"
            variant={selectedRole === "debtor" ? "primary" : "secondary"}
            onPress={() => setValue("role", "debtor")}
            style={styles.optionButton}
          />
          <AppButton
            title="Creditor"
            variant={selectedRole === "creditor" ? "primary" : "secondary"}
            onPress={() => setValue("role", "creditor")}
            style={styles.optionButton}
          />
        </View>
      </View>

      <View style={styles.optionWrap}>
        <Text style={styles.label}>Nguoi cong no</Text>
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
            <Text style={styles.emptyText}>Chua co nguoi cong no. Vao Cau hinh de tao truoc.</Text>
          )}
        </View>
      </View>

      <Controller
        control={control}
        name="debtDate"
        render={({ field }) => (
          <AppInput
            label="Ngay"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            value={field.value}
            placeholder="YYYY-MM-DD"
            error={formState.errors.debtDate?.message as string | undefined}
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

      <AppButton title="Luu cong no" onPress={onSubmit} disabled={formState.isSubmitting} />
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
