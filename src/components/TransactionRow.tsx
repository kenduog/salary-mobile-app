import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../theme";
import { Transaction } from "../types";
import { formatDateVN } from "../utils/date";
import { categoryName, transactionType } from "../utils/transactions";
import { MoneyText } from "./ui/MoneyText";

interface TransactionRowProps {
  item: Transaction;
  showDate?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

export function TransactionRow({ item, showDate, onPress, onLongPress }: TransactionRowProps) {
  const type = transactionType(item);
  const income = type === "income";
  const subtitle = [showDate ? formatDateVN(item.date) : null, item.note?.trim() || null].filter(Boolean).join(" · ");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${categoryName(item)}, ${income ? "thu" : "chi"} ${item.amount} đồng`}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: income ? colors.incomeSoft : colors.expenseSoft }]}>
        <Ionicons name={income ? "arrow-down" : "arrow-up"} size={18} color={income ? colors.income : colors.expense} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {categoryName(item)}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <MoneyText value={item.amount} prefix={income ? "+" : "-"} tone={type} style={styles.amount} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    backgroundColor: colors.surface,
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 62,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10
  },
  pressed: {
    backgroundColor: colors.surfaceMuted
  },
  icon: {
    alignItems: "center",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  text: {
    flex: 1,
    gap: 2
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13
  },
  amount: {
    fontSize: 16,
    maxWidth: "45%"
  }
});
