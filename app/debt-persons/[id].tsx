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
      showSuccess("Đã cập nhật người công nợ");
      router.back();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Không thể cập nhật người công nợ");
    }
  });

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xóa người công nợ", "Bạn có chắc muốn xóa người này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Đã xóa người công nợ");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Không thể xóa người công nợ")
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
        <Text style={styles.emptyText}>Không tìm thấy người công nợ cần sửa.</Text>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Sửa người công nợ"
        subtitle="Cập nhật thông tin người được gắn cho công nợ"
      />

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
          />
        )}
      />

      <AppButton
        title="Cập nhật"
        icon="checkmark-circle-outline"
        onPress={onSubmit}
        disabled={formState.isSubmitting}
      />
      <AppButton title="Xóa người" icon="trash-outline" variant="danger" onPress={onDelete} />
    </KeyboardAwareScrollView>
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
