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
import { useDebtPersons } from "@/src/hooks/useDebtPersons";
import { useDebts } from "@/src/hooks/useDebts";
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
        debtDate: item.debtDate?.slice(0, 10),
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
      showSuccess("Da cap nhat cong no");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the cap nhat cong no");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xoa cong no", "Ban co chac muon xoa cong no nay?", [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Da xoa cong no");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Khong the xoa cong no")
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
        <Text style={styles.emptyText}>Khong tim thay cong no can sua.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Sua cong no"
        subtitle="Cap nhat vai tro, nguoi, ngay va so tien cong no"
      />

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

      <AppButton title="Cap nhat" onPress={onSubmit} disabled={formState.isSubmitting} />
      <AppButton title="Xoa cong no" variant="danger" onPress={onDelete} />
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
