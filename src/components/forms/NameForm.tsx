import { zodResolver } from "@hookform/resolvers/zod";
import { Stack } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";

import { colors, spacing } from "../../theme";
import { categorySchema, CategoryFormValues, debtPersonSchema } from "../../validations/schemas";
import { HeaderTextButton } from "../HeaderTextButton";
import { Button } from "../ui/Button";
import { FormScreen } from "../ui/FormScreen";
import { SegmentedControl } from "../ui/SegmentedControl";
import { TextField } from "../ui/TextField";

interface CategoryFormProps {
  initialValues: CategoryFormValues;
  submitLabel: string;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  onDelete?: () => void;
}

export function CategoryForm({ initialValues, submitLabel, onSubmit, onDelete }: CategoryFormProps) {
  const { control, handleSubmit, formState } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: initialValues
  });

  const submit = handleSubmit(async (values) => onSubmit({ ...values, name: values.name.trim() }));

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderTextButton title="Lưu" bold loading={formState.isSubmitting} onPress={() => void submit()} />
          )
        }}
      />
      <FormScreen>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <SegmentedControl
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: "expense", label: "Danh mục chi", activeColor: colors.expense },
                { value: "income", label: "Danh mục thu", activeColor: colors.income }
              ]}
            />
          )}
        />
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <TextField
              label="Tên danh mục"
              autoFocus={!onDelete}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder="Ví dụ: Lương, Ăn uống"
              returnKeyType="done"
              onSubmitEditing={() => void submit()}
              error={fieldState.error?.message}
            />
          )}
        />
        <View style={styles.actions}>
          <Button title={submitLabel} icon="checkmark-circle" loading={formState.isSubmitting} onPress={() => void submit()} />
          {onDelete ? <Button title="Xóa danh mục" icon="trash-outline" variant="dangerTinted" onPress={onDelete} /> : null}
        </View>
      </FormScreen>
    </>
  );
}

interface PersonFormProps {
  initialName: string;
  submitLabel: string;
  onSubmit: (values: { name: string }) => Promise<void>;
  onDelete?: () => void;
}

export function PersonForm({ initialName, submitLabel, onSubmit, onDelete }: PersonFormProps) {
  const { control, handleSubmit, formState } = useForm<{ name: string }>({
    resolver: zodResolver(debtPersonSchema),
    defaultValues: { name: initialName }
  });

  const submit = handleSubmit(async (values) => onSubmit({ name: values.name.trim() }));

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderTextButton title="Lưu" bold loading={formState.isSubmitting} onPress={() => void submit()} />
          )
        }}
      />
      <FormScreen>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <TextField
              label="Tên người"
              autoFocus={!onDelete}
              autoCapitalize="words"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder="Ví dụ: Anh Nam"
              returnKeyType="done"
              onSubmitEditing={() => void submit()}
              error={fieldState.error?.message}
            />
          )}
        />
        <View style={styles.actions}>
          <Button title={submitLabel} icon="checkmark-circle" loading={formState.isSubmitting} onPress={() => void submit()} />
          {onDelete ? <Button title="Xóa người này" icon="trash-outline" variant="dangerTinted" onPress={onDelete} /> : null}
        </View>
      </FormScreen>
    </>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm
  }
});
