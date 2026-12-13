import { zodResolver } from "@hookform/resolvers/zod";
import { Stack } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

import { useDebtPersonStore } from "../../store/useDebtPersonStore";
import { DebtPayload } from "../../store/useDebtStore";
import { colors, spacing } from "../../theme";
import { toISODate } from "../../utils/date";
import { debtRoleLabel } from "../../utils/labels";
import { formatMoney, parseMoney } from "../../utils/money";
import { debtSchema, DebtFormValues } from "../../validations/schemas";
import { ChipPicker } from "../ChipPicker";
import { HeaderTextButton } from "../HeaderTextButton";
import { Button } from "../ui/Button";
import { DateField } from "../ui/DateField";
import { FormScreen } from "../ui/FormScreen";
import { MoneyField } from "../ui/MoneyField";
import { SegmentedControl } from "../ui/SegmentedControl";
import { TextField } from "../ui/TextField";

interface DebtFormProps {
  initialValues: DebtFormValues;
  submitLabel: string;
  /** Số đã trả – để cảnh báo khi sửa số tiền nhỏ hơn số đã trả. */
  paidAmount?: number;
  onSubmit: (payload: DebtPayload) => Promise<void>;
  onDelete?: () => void;
  /** Màn tạo mới: hiện công tắc tự tạo khoản thu/chi. */
  showRecordOption?: boolean;
}

export function DebtForm({ initialValues, submitLabel, paidAmount = 0, onSubmit, onDelete, showRecordOption }: DebtFormProps) {
  const [recordTransaction, setRecordTransaction] = useState(true);
  const persons = useDebtPersonStore((state) => state.data);
  const createPerson = useDebtPersonStore((state) => state.create);

  const { control, handleSubmit, watch, setError, formState } = useForm<DebtFormValues>({
    resolver: zodResolver(debtSchema),
    defaultValues: initialValues
  });

  const role = watch("role");
  const accent = role === "debtor" ? colors.income : colors.expense;
  const accentSoft = role === "debtor" ? colors.incomeSoft : colors.expenseSoft;

  const submit = handleSubmit(async (values) => {
    const amount = parseMoney(values.amount);
    if (paidAmount > 0 && amount < paidAmount) {
      setError("amount", { message: `Không được nhỏ hơn số đã trả (${formatMoney(paidAmount)} đ)` });
      return;
    }
    await onSubmit({
      personId: values.personId,
      role: values.role,
      amount,
      debtDate: toISODate(values.debtDate),
      note: values.note.trim(),
      ...(showRecordOption ? { recordTransaction } : null)
    });
  });

  const saving = formState.isSubmitting;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => <HeaderTextButton title="Lưu" bold loading={saving} onPress={() => void submit()} />
        }}
      />
      <FormScreen>
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <View style={styles.roleBlock}>
              <SegmentedControl
                value={field.value}
                onChange={field.onChange}
                options={[
                  { value: "debtor", label: "Cho vay", activeColor: colors.income },
                  { value: "creditor", label: "Đi vay", activeColor: colors.expense }
                ]}
              />
              <Text style={styles.roleHint}>{debtRoleLabel[field.value]}</Text>
            </View>
          )}
        />

        <Controller
          control={control}
          name="amount"
          render={({ field, fieldState }) => (
            <MoneyField
              large
              label="Số tiền"
              color={accent}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="personId"
          render={({ field, fieldState }) => (
            <ChipPicker
              label="Người"
              options={persons.map((person) => ({ id: person._id, label: person.name }))}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              accentColor={accent}
              accentSoft={accentSoft}
              emptyText="Chưa có ai trong danh sách. Thêm người mới để tiếp tục."
              addLabel="Thêm người"
              addPlaceholder="Tên người"
              onCreate={async (name) => (await createPerson({ name }))._id}
            />
          )}
        />

        <Controller
          control={control}
          name="debtDate"
          render={({ field, fieldState }) => (
            <DateField label="Ngày" value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />

        <Controller
          control={control}
          name="note"
          render={({ field, fieldState }) => (
            <TextField
              label="Ghi chú"
              multiline
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder="Lý do, hạn trả... (không bắt buộc)"
              error={fieldState.error?.message}
            />
          )}
        />

        {showRecordOption ? (
          <View style={styles.recordRow}>
            <View style={styles.recordText}>
              <Text style={styles.recordTitle}>
                {role === "debtor" ? "Tự tạo khoản chi \"Con nợ mượn tiền\"" : "Tự tạo khoản thu \"Đi vay\""}
              </Text>
              <Text style={styles.recordHint}>
                {role === "debtor"
                  ? "Tiền đưa cho người mượn được trừ khỏi số dư. Khi họ trả, app tự tạo khoản thu \"Con nợ trả nợ\"."
                  : "Tiền vay được cộng vào số dư. Khi bạn trả, app tự tạo khoản chi \"Trả tiền nợ\"."}
              </Text>
            </View>
            <Switch
              value={recordTransaction}
              onValueChange={setRecordTransaction}
              trackColor={{ true: colors.primary, false: colors.borderStrong }}
            />
          </View>
        ) : null}

        <View style={styles.actions}>
          <Button title={submitLabel} icon="checkmark-circle" loading={saving} onPress={() => void submit()} />
          {onDelete ? <Button title="Xóa công nợ" icon="trash-outline" variant="dangerTinted" onPress={onDelete} /> : null}
        </View>
      </FormScreen>
    </>
  );
}

const styles = StyleSheet.create({
  roleBlock: {
    gap: spacing.sm
  },
  roleHint: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center"
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm
  },
  recordRow: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 14,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md
  },
  recordText: {
    flex: 1,
    gap: 2
  },
  recordTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  recordHint: {
    color: colors.muted,
    fontSize: 13
  }
});
