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
import { showError, showSuccess } from "@/src/utils/toast";
import { debtPersonSchema } from "@/src/validations/debtPerson.schema";

export default function DebtPersonDetailScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data, loading, updateItem, removeItem } = useDebtPersons();
  const personItems = Array.isArray(data) ? data : [];
  const item = personItems.find((entry) => entry._id === id);

  const { control, handleSubmit, reset, formState } = useForm<any>({
    resolver: zodResolver(debtPersonSchema),
    defaultValues: {
      name: ""
    }
  });

  useEffect(() => {
    if (item) {
      reset({
        name: item.name
      });
    }
  }, [item, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (!id) {
      return;
    }

    try {
      await updateItem(id, values);
      showSuccess("Da cap nhat nguoi cong no");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Khong the cap nhat nguoi cong no");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xoa nguoi cong no", "Ban co chac muon xoa nguoi nay?", [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Da xoa nguoi cong no");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Khong the xoa nguoi cong no")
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
        <Text style={styles.emptyText}>Khong tim thay nguoi cong no can sua.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Sua nguoi cong no"
        subtitle="Cap nhat thong tin nguoi duoc gan cho cong no"
      />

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
          />
        )}
      />

      <AppButton title="Cap nhat" onPress={onSubmit} disabled={formState.isSubmitting} />
      <AppButton title="Xoa nguoi" variant="danger" onPress={onDelete} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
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
