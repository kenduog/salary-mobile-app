import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "../theme";
import { Debt } from "../types";
import { debtPersonName, debtRemaining } from "../utils/debts";
import { formatMoney, parseMoney } from "../utils/money";
import { Button } from "./ui/Button";
import { MoneyField } from "./ui/MoneyField";
import { MoneyText } from "./ui/MoneyText";
import { Sheet } from "./ui/Sheet";

interface RepaySheetProps {
  debt: Debt | null;
  submitting?: boolean;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}

export function RepaySheet({ debt, submitting, onConfirm, onClose }: RepaySheetProps) {
  const remaining = debt ? debtRemaining(debt) : 0;
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const lend = debt?.role === "debtor";

  useEffect(() => {
    if (debt) {
      setAmount(String(debtRemaining(debt)));
      setError(null);
    }
  }, [debt]);

  const confirm = () => {
    const value = parseMoney(amount);
    if (value <= 0) {
      setError("Vui lòng nhập số tiền hợp lệ");
      return;
    }
    if (value > remaining) {
      setError(`Không được vượt quá ${formatMoney(remaining)} đ`);
      return;
    }
    setError(null);
    onConfirm(value);
  };

  return (
    <Sheet
      visible={Boolean(debt)}
      title={lend ? "Ghi nhận thu nợ" : "Ghi nhận trả nợ"}
      subtitle={debt ? debtPersonName(debt) : undefined}
      onClose={onClose}
    >
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Còn lại</Text>
        <MoneyText value={remaining} tone={lend ? "income" : "expense"} style={styles.summaryValue} />
      </View>

      <MoneyField
        label="Số tiền"
        value={amount}
        onChange={(value) => {
          setAmount(value);
          setError(null);
        }}
        error={error ?? undefined}
      />

      <View style={styles.presets}>
        <Button title="Một nửa" variant="secondary" size="sm" onPress={() => setAmount(String(Math.round(remaining / 2)))} style={styles.flex} />
        <Button title="Toàn bộ" variant="secondary" size="sm" onPress={() => setAmount(String(remaining))} style={styles.flex} />
      </View>

      <Text style={styles.hint}>
        Hệ thống sẽ tự tạo một khoản {lend ? "thu" : "chi"} tương ứng vào ngày hôm nay.
      </Text>

      <View style={styles.footer}>
        <Button title="Hủy" variant="secondary" onPress={onClose} style={styles.flex} />
        <Button title="Xác nhận" icon="checkmark" loading={submitting} onPress={confirm} style={styles.flex} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  summary: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: spacing.lg
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "600"
  },
  summaryValue: {
    fontSize: 20,
    maxWidth: "60%"
  },
  presets: {
    flexDirection: "row",
    gap: spacing.sm
  },
  hint: {
    color: colors.muted,
    fontSize: 13
  },
  footer: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.sm
  },
  flex: {
    flex: 1
  }
});
