import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { Debt } from "../types";
import { debtRoleLabel } from "../utils/labels";
import { formatMoney } from "../utils/money";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { MoneyInput } from "./MoneyInput";
import { MoneyText } from "./MoneyText";

interface RepayDebtDialogProps {
  debt: Debt | null;
  submitting?: boolean;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}

function getRemaining(debt: Debt | null) {
  if (!debt) {
    return 0;
  }

  if (typeof debt.remaining === "number") {
    return debt.remaining;
  }

  return Math.max(debt.amount - (debt.paidAmount || 0), 0);
}

export function RepayDebtDialog({ debt, submitting, onConfirm, onClose }: RepayDebtDialogProps) {
  const remaining = getRemaining(debt);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (debt) {
      setAmount(String(remaining));
      setError(null);
    }
  }, [debt, remaining]);

  const isIncome = debt?.role === "debtor";

  const parsedAmount = useMemo(() => {
    const normalized = amount.replace(/[^\d]/g, "");
    return Number(normalized);
  }, [amount]);

  const handleConfirm = () => {
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Vui lòng nhập số tiền hợp lệ");
      return;
    }

    if (parsedAmount > remaining) {
      setError(`Số tiền không được vượt quá ${formatMoney(remaining)} đ`);
      return;
    }

    setError(null);
    onConfirm(parsedAmount);
  };

  return (
    <Modal visible={!!debt} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <AppCard style={styles.card}>
          <Text style={styles.title}>Trả nợ</Text>
          {debt ? (
            <>
              <Text style={styles.person}>{debt.personId.name}</Text>
              <Text style={styles.role}>{debtRoleLabel[debt.role]}</Text>
              <View style={styles.remainingRow}>
                <Text style={styles.remainingLabel}>Còn lại</Text>
                <MoneyText value={remaining} variant={isIncome ? "income" : "expense"} style={styles.remaining} />
              </View>
            </>
          ) : null}

          <MoneyInput
            label="Số tiền trả"
            value={amount}
            onChangeText={setAmount}
            error={error ?? undefined}
            placeholder="Nhập số tiền"
          />

          <View style={styles.footer}>
            <AppButton title="Hủy" variant="ghost" onPress={onClose} style={styles.footerButton} />
            <AppButton
              title="Xác nhận"
              icon="checkmark"
              onPress={handleConfirm}
              disabled={submitting}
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
    gap: 10,
    maxWidth: 380,
    width: "100%"
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  person: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  role: {
    color: colors.muted,
    fontSize: 13
  },
  remainingRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4
  },
  remainingLabel: {
    color: colors.muted,
    fontSize: 14
  },
  remaining: {
    fontSize: 18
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
