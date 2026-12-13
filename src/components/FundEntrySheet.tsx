import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "../theme";
import { Fund } from "../types";
import { formatMoney, parseMoney } from "../utils/money";
import { monthlyNeeded } from "../utils/funds";
import { Button } from "./ui/Button";
import { MoneyField } from "./ui/MoneyField";
import { MoneyText } from "./ui/MoneyText";
import { SegmentedControl } from "./ui/SegmentedControl";
import { Sheet } from "./ui/Sheet";
import { TextField } from "./ui/TextField";

export type FundEntryMode = "deposit" | "withdraw";

interface FundEntrySheetProps {
  fund: Fund | null;
  initialMode?: FundEntryMode;
  submitting?: boolean;
  onConfirm: (signedAmount: number, note: string) => void;
  onClose: () => void;
}

export function FundEntrySheet({ fund, initialMode = "deposit", submitting, onConfirm, onClose }: FundEntrySheetProps) {
  const [mode, setMode] = useState<FundEntryMode>(initialMode);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (fund) {
      setMode(initialMode);
      setAmount("");
      setNote("");
      setError(null);
    }
  }, [fund, initialMode]);

  const perMonth = fund ? monthlyNeeded(fund) : null;
  const suggestions = [perMonth, 100_000, 500_000, 1_000_000]
    .filter((value): value is number => Boolean(value))
    .filter((value, index, list) => list.indexOf(value) === index)
    .slice(0, 4);

  const confirm = () => {
    const value = parseMoney(amount);
    if (value <= 0) {
      setError("Vui lòng nhập số tiền");
      return;
    }
    if (mode === "withdraw" && fund && value > fund.balance) {
      setError(`Quỹ chỉ còn ${formatMoney(fund.balance)} đ`);
      return;
    }
    onConfirm(mode === "deposit" ? value : -value, note.trim());
  };

  return (
    <Sheet visible={Boolean(fund)} title={fund?.name ?? ""} subtitle="Nạp thêm hoặc rút tiền khỏi quỹ" onClose={onClose}>
      <SegmentedControl
        value={mode}
        onChange={(next) => {
          setMode(next);
          setError(null);
        }}
        options={[
          { value: "deposit", label: "Nạp vào", activeColor: colors.income },
          { value: "withdraw", label: "Rút ra", activeColor: colors.expense }
        ]}
      />
      <View style={styles.summary}>
        <Text style={styles.label}>Số dư quỹ</Text>
        <MoneyText value={fund?.balance ?? 0} style={styles.value} />
      </View>
      <MoneyField
        label="Số tiền"
        value={amount}
        onChange={(value) => {
          setAmount(value);
          setError(null);
        }}
        error={error ?? undefined}
        suggestions={mode === "deposit" ? suggestions : fund?.balance ? [fund.balance] : []}
      />
      <TextField label="Ghi chú" value={note} onChangeText={setNote} placeholder="Không bắt buộc" />
      <Text style={styles.hint}>
        Quỹ là phần tiền bạn &quot;khóa lại&quot; trong số dư – nạp/rút quỹ không tính vào thu chi.
      </Text>
      <View style={styles.footer}>
        <Button title="Hủy" variant="secondary" onPress={onClose} style={styles.flex} />
        <Button
          title={mode === "deposit" ? "Nạp vào quỹ" : "Rút khỏi quỹ"}
          icon="checkmark"
          variant={mode === "deposit" ? "primary" : "danger"}
          loading={submitting}
          onPress={confirm}
          style={styles.flex}
        />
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
  label: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "600"
  },
  value: {
    fontSize: 20,
    maxWidth: "60%"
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
