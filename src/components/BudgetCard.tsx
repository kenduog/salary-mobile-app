import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BudgetStatus } from "../hooks/useBudgets";
import { colors, radius, shadow, spacing } from "../theme";
import { formatCompactMoney, formatMoney } from "../utils/money";
import { ProgressBar } from "./ui/ProgressBar";

interface BudgetCardProps {
  status: BudgetStatus;
  categoryNames: string;
  onPress: () => void;
  onLongPress?: () => void;
}

export function budgetTone(ratio: number) {
  if (ratio >= 1) {
    return colors.expense;
  }
  if (ratio >= 0.8) {
    return colors.warning;
  }
  return colors.income;
}

export function BudgetCard({ status, categoryNames, onPress, onLongPress }: BudgetCardProps) {
  const { fund, spent, limit, remaining, ratio, daysLeft, perDay } = status;
  const tone = budgetTone(ratio);
  const over = remaining < 0;

  return (
    <Pressable
      accessibilityHint="Chạm để sửa, nhấn giữ để xem thao tác"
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
          <Text style={styles.meta} numberOfLines={1}>
            {categoryNames}
          </Text>
        </View>
        <View style={styles.amountWrap}>
          <Text style={[styles.amount, { color: tone }]} numberOfLines={1}>
            {formatCompactMoney(spent)}
          </Text>
          <Text style={styles.limit}>/ {formatCompactMoney(limit)}</Text>
        </View>
      </View>
      <ProgressBar progress={Math.min(ratio, 1)} color={tone} track={colors.surfaceMuted} height={8} />
      <Text style={[styles.hint, over && { color: colors.expense }]}>
        {over
          ? `Vượt ngân sách ${formatMoney(-remaining)} đ`
          : `Còn ${formatMoney(remaining)} đ · ~${formatCompactMoney(perDay)}/ngày (${daysLeft} ngày)`}
      </Text>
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
    alignItems: "flex-end"
  },
  amount: {
    fontSize: 17,
    fontWeight: "800"
  },
  limit: {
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
