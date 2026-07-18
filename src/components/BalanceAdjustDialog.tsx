import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { formatMoney } from "../utils/money";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { MoneyInput } from "./MoneyInput";
import { MoneyText } from "./MoneyText";

interface BalanceAdjustDialogProps {
  visible: boolean;
  currentBalance: number;
  submitting?: boolean;
  onConfirm: (target: number) => void;
  onClose: () => void;
}

export function BalanceAdjustDialog({
  visible,
  currentBalance,
  submitting,
  onConfirm,
  onClose
}: BalanceAdjustDialogProps) {
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (visible) {
      setAmount(String(Math.max(currentBalance, 0)));
    }
  }, [visible, currentBalance]);

  const target = useMemo(() => Number(amount.replace(/\D/g, "")), [amount]);
  const diff = target - currentBalance;

  const preview = useMemo(() => {
    if (!amount) {
      return { text: "Nhập số tiền thực tế đang có", tone: "neutral" as const };
    }
    if (diff === 0) {
      return { text: "Số dư đã khớp, không cần điều chỉnh", tone: "neutral" as const };
    }
    if (diff > 0) {
      return { text: `Sẽ tạo khoản thu ${formatMoney(diff)} đ`, tone: "income" as const };
    }
    return { text: `Sẽ tạo khoản chi ${formatMoney(Math.abs(diff))} đ`, tone: "expense" as const };
  }, [amount, diff]);

  const previewColor =
    preview.tone === "income"
      ? colors.income
      : preview.tone === "expense"
        ? colors.expense
        : colors.muted;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <AppCard style={styles.card}>
          <Text style={styles.title}>Cân bằng số dư</Text>
          <Text style={styles.hint}>
            Nhập số tiền thực tế bạn đang có, hệ thống sẽ tự tạo một khoản thu hoặc chi để số dư khớp.
          </Text>

          <View style={styles.currentRow}>
            <Text style={styles.currentLabel}>Số dư hiện tại</Text>
            <MoneyText value={currentBalance} style={styles.currentValue} />
          </View>

          <MoneyInput
            label="Số tiền thực tế đang có"
            value={amount}
            onChangeText={setAmount}
            placeholder="Nhập số tiền"
          />

          <Text style={[styles.preview, { color: previewColor }]}>{preview.text}</Text>

          <View style={styles.footer}>
            <AppButton title="Hủy" variant="ghost" onPress={onClose} style={styles.footerButton} />
            <AppButton
              title="Xác nhận"
              icon="checkmark"
              onPress={() => onConfirm(target)}
              disabled={submitting || !amount}
              style={styles.footerButton}
            />
          </View>
        </AppCard>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: "center",
    backgroundColor: "rgba(17, 24, 39, 0.38)",
    flex: 1,
    justifyContent: "center",
    padding: 20
  },
  card: {
    gap: 12,
    maxWidth: 380,
    width: "100%"
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18
  },
  currentRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  currentLabel: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  currentValue: {
    fontSize: 18
  },
  preview: {
    fontSize: 14,
    fontWeight: "700"
  },
  footer: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end",
    marginTop: 4
  },
  footerButton: {
    flex: 1
  }
});
