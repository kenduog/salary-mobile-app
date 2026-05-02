import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { Transaction } from "../types";
import { formatDateVN } from "../utils/date";
import { categoryTypeLabel } from "../utils/labels";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { MoneyText } from "./MoneyText";

interface TransactionItemProps {
  item: Transaction;
  onEdit: () => void;
  onDelete: () => void;
}

export function TransactionItem({ item, onEdit, onDelete }: TransactionItemProps) {
  const variant = item.categoryId.type === "income" ? "income" : "expense";

  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.mainInfo}>
          <Text style={styles.category}>{item.categoryId.name}</Text>
          <Text style={styles.meta}>
            {categoryTypeLabel[item.categoryId.type]} · {formatDateVN(item.date)}
          </Text>
        </View>
        <MoneyText value={item.amount} variant={variant} style={styles.amount} />
      </View>
      <Text style={styles.note}>{item.note || "Không có ghi chú"}</Text>
      <View style={styles.actions}>
        <AppButton title="Sửa" icon="create-outline" variant="secondary" onPress={onEdit} style={styles.actionButton} />
        <AppButton title="Xóa" icon="trash-outline" variant="danger" onPress={onDelete} style={styles.actionButton} />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  mainInfo: {
    flex: 1,
    gap: 4,
    paddingRight: 12
  },
  category: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "700"
  },
  meta: {
    color: colors.muted,
    fontSize: 13
  },
  amount: {
    fontSize: 18
  },
  note: {
    color: colors.muted,
    fontSize: 14
  },
  actions: {
    flexDirection: "row",
    gap: 12
  },
  actionButton: {
    flex: 1
  }
});
