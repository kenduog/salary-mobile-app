import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "../theme";
import { CategoryType, Transaction } from "../types";
import { categoryName, transactionType } from "../utils/transactions";
import { EmptyState } from "./ui/EmptyState";
import { MoneyText } from "./ui/MoneyText";
import { ProgressBar } from "./ui/ProgressBar";

interface CategoryBreakdownProps {
  transactions: Transaction[];
  type: CategoryType;
}

export function CategoryBreakdown({ transactions, type }: CategoryBreakdownProps) {
  const grouped = new Map<string, { id: string; name: string; total: number; count: number }>();

  for (const transaction of transactions) {
    if (transactionType(transaction) !== type) {
      continue;
    }
    const id = transaction.categoryId?._id ?? "unknown";
    const existing = grouped.get(id);
    if (existing) {
      existing.total += transaction.amount;
      existing.count += 1;
    } else {
      grouped.set(id, { id, name: categoryName(transaction), total: transaction.amount, count: 1 });
    }
  }

  const rows = Array.from(grouped.values()).sort((a, b) => b.total - a.total);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const tone = type === "income" ? colors.income : colors.expense;
  const track = type === "income" ? colors.incomeSoft : colors.expenseSoft;

  if (!rows.length) {
    return (
      <EmptyState
        icon="pie-chart-outline"
        title={type === "income" ? "Chưa có khoản thu" : "Chưa có khoản chi"}
        description="Không có giao dịch trong kỳ này."
      />
    );
  }

  return (
    <View style={styles.list}>
      {rows.map((row) => {
        const ratio = total > 0 ? row.total / total : 0;
        return (
          <View key={row.id} style={styles.row}>
            <View style={styles.rowHeader}>
              <Text style={styles.name} numberOfLines={1}>
                {row.name}
              </Text>
              <MoneyText value={row.total} tone={type} style={styles.amount} />
            </View>
            <ProgressBar progress={Math.max(ratio, 0.02)} color={tone} track={track} />
            <Text style={styles.meta}>
              {Math.round(ratio * 100)}% · {row.count} giao dịch
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.lg
  },
  row: {
    gap: 6
  },
  rowHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  name: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: "600"
  },
  amount: {
    fontSize: 15,
    maxWidth: "50%"
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  }
});
