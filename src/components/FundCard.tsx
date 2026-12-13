import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, shadow, spacing } from "../theme";
import { Fund } from "../types";
import { formatDateVN } from "../utils/date";
import { fundProgress, isOverdue, monthlyNeeded } from "../utils/funds";
import { formatCompactMoney, formatMoney } from "../utils/money";
import { MoneyText } from "./ui/MoneyText";
import { ProgressBar } from "./ui/ProgressBar";

interface FundCardProps {
  fund: Fund;
  onPress: () => void;
  onLongPress?: () => void;
}

export function FundCard({ fund, onPress, onLongPress }: FundCardProps) {
  const hasTarget = fund.targetAmount > 0;
  const progress = fundProgress(fund);
  const done = hasTarget && progress >= 1;
  const perMonth = monthlyNeeded(fund);
  const overdue = isOverdue(fund);

  let hint = "Chưa đặt mục tiêu";
  if (done) {
    hint = "🎉 Đã đạt mục tiêu";
  } else if (overdue) {
    hint = `Quá hạn ${formatDateVN(fund.targetDate)} – còn thiếu ${formatMoney(fund.targetAmount - fund.balance)} đ`;
  } else if (perMonth) {
    hint = `Cần ~${formatCompactMoney(perMonth)}/tháng để xong trước ${formatDateVN(fund.targetDate)}`;
  } else if (hasTarget) {
    hint = `Còn thiếu ${formatMoney(fund.targetAmount - fund.balance)} đ`;
  }

  return (
    <Pressable
      accessibilityHint="Chạm để xem chi tiết, nhấn giữ để xem thao tác"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: `${fund.color}22` }]}>
          <Ionicons name={fund.icon as ComponentProps<typeof Ionicons>["name"]} size={20} color={fund.color} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {fund.name}
          </Text>
          {fund.allocationPercent > 0 ? <Text style={styles.meta}>Chia {fund.allocationPercent}% thu nhập</Text> : null}
        </View>
        <View style={styles.amountWrap}>
          <MoneyText value={fund.balance} style={styles.amount} />
          {hasTarget ? <Text style={styles.target}>/ {formatCompactMoney(fund.targetAmount)}</Text> : null}
        </View>
      </View>
      {hasTarget ? <ProgressBar progress={progress} color={fund.color} track={`${fund.color}22`} height={8} /> : null}
      <Text style={[styles.hint, overdue && { color: colors.expense }, done && { color: colors.income }]}>{hint}</Text>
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
  pressed: {
    opacity: 0.85
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md
  },
  icon: {
    alignItems: "center",
    borderRadius: 12,
    height: 42,
    justifyContent: "center",
    width: 42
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
    fontSize: 12,
    fontWeight: "600"
  },
  amountWrap: {
    alignItems: "flex-end",
    maxWidth: "45%"
  },
  amount: {
    fontSize: 17
  },
  target: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600"
  }
});
