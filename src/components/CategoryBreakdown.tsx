import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { CategoryType, Transaction } from "../types";
import { formatMoney } from "../utils/money";
import { EmptyState } from "./EmptyState";
import { MoneyText } from "./MoneyText";

interface CategoryBreakdownProps {
  transactions: Transaction[];
  type: CategoryType;
}

interface CategoryRow {
  id: string;
  name: string;
  total: number;
}

export function CategoryBreakdown({ transactions, type }: CategoryBreakdownProps) {
  const rows = useMemo(() => {
    const grouped = new Map<string, CategoryRow>();

    for (const transaction of transactions) {
      const category = transaction.categoryId;

      if (!category || category.type !== type) {
        continue;
      }

      const existing = grouped.get(category._id);

      if (existing) {
        existing.total += transaction.amount;
      } else {
        grouped.set(category._id, {
          id: category._id,
          name: category.name,
          total: transaction.amount
        });
      }
    }

    return Array.from(grouped.values()).sort((a, b) => b.total - a.total);
  }, [transactions, type]);

  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const tone = type === "income" ? colors.income : colors.expense;
  const track = type === "income" ? colors.incomeSoft : colors.expenseSoft;

  if (!rows.length) {
    return (
      <EmptyState
        title={type === "income" ? "Chưa có khoản thu" : "Chưa có khoản chi"}
        description="Chưa có giao dịch trong kỳ này để thống kê theo danh mục."
      />
    );
  }

  return (
    <View style={styles.list}>
      {rows.map((row) => {
        const percent = total > 0 ? Math.round((row.total / total) * 100) : 0;

        return (
          <View key={row.id} style={styles.row}>
            <View style={styles.rowHeader}>
              <Text style={styles.name} numberOfLines={1}>
                {row.name}
              </Text>
              <Text style={styles.percent}>{percent}%</Text>
            </View>
            <View style={[styles.track, { backgroundColor: track }]}>
              <View style={[styles.bar, { backgroundColor: tone, width: `${Math.max(percent, 2)}%` }]} />
            </View>
            <MoneyText
              value={row.total}
              variant={type === "income" ? "income" : "expense"}
              style={styles.amount}
            />
          </View>
        );
      })}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Tổng cộng</Text>
        <Text style={styles.totalValue}>{formatMoney(total)} đ</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 14
  },
  row: {
    gap: 6
  },
  rowHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  name: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    paddingRight: 8
  },
  percent: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  track: {
    borderRadius: 999,
    height: 10,
    overflow: "hidden",
    width: "100%"
  },
  bar: {
    borderRadius: 999,
    height: 10
  },
  amount: {
    fontSize: 15
  },
  totalRow: {
    alignItems: "center",
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12
  },
  totalLabel: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  totalValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800"
  }
});
