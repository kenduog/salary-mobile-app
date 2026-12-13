import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadow, spacing } from "../theme";
import { Debt } from "../types";
import { formatDateVN } from "../utils/date";
import { debtPaid, debtPersonName, debtRemaining, isDebtSettled } from "../utils/debts";
import { debtRoleShortLabel } from "../utils/labels";
import { formatMoney } from "../utils/money";
import { Button } from "./ui/Button";
import { MoneyText } from "./ui/MoneyText";
import { ProgressBar } from "./ui/ProgressBar";

interface DebtCardProps {
  item: Debt;
  onPress: () => void;
  onRepay: () => void;
  onLongPress?: () => void;
}

export function DebtCard({ item, onPress, onRepay, onLongPress }: DebtCardProps) {
  const paid = debtPaid(item);
  const remaining = debtRemaining(item);
  const settled = isDebtSettled(item);
  const lend = item.role === "debtor";
  const accent = lend ? colors.income : colors.expense;
  const accentSoft = lend ? colors.incomeSoft : colors.expenseSoft;
  const name = debtPersonName(item);

  return (
    <Pressable
      accessibilityHint="Chạm để sửa, nhấn giữ để xem thao tác"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      style={({ pressed }) => [styles.card, settled && styles.settled, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: accentSoft }]}>
          <Text style={[styles.avatarText, { color: accent }]}>{name.trim().charAt(0).toUpperCase() || "?"}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {debtRoleShortLabel[item.role]} · {formatDateVN(item.debtDate)}
          </Text>
        </View>
        <View style={styles.amountWrap}>
          <MoneyText value={settled ? item.amount : remaining} tone={settled ? "neutral" : lend ? "income" : "expense"} style={styles.amount} />
          <Text style={styles.amountCaption}>{settled ? "Đã tất toán" : "Còn lại"}</Text>
        </View>
      </View>

      {paid > 0 && !settled ? (
        <View style={styles.progressBlock}>
          <ProgressBar progress={paid / Math.max(item.amount, 1)} color={accent} track={accentSoft} />
          <Text style={styles.progressText}>
            Đã trả {formatMoney(paid)} / {formatMoney(item.amount)} đ
          </Text>
        </View>
      ) : null}

      {item.note ? (
        <Text style={styles.note} numberOfLines={2}>
          {item.note}
        </Text>
      ) : null}

      {!settled ? (
        <Button
          title={lend ? "Ghi nhận thu nợ" : "Ghi nhận trả nợ"}
          icon="cash-outline"
          variant="tinted"
          size="sm"
          onPress={onRepay}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
    padding: spacing.lg,
    ...shadow
  },
  settled: {
    opacity: 0.7
  },
  pressed: {
    opacity: 0.85
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md
  },
  avatar: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "800"
  },
  info: {
    flex: 1,
    gap: 2
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  meta: {
    color: colors.muted,
    fontSize: 13
  },
  amountWrap: {
    alignItems: "flex-end",
    maxWidth: "45%"
  },
  amount: {
    fontSize: 17
  },
  amountCaption: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  },
  progressBlock: {
    gap: 6
  },
  progressText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  },
  note: {
    color: colors.textSecondary,
    fontSize: 14
  }
});
