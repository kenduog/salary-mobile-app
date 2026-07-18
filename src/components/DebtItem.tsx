import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { Debt } from "../types";
import { formatDateVN } from "../utils/date";
import { debtRoleLabel } from "../utils/labels";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { MoneyText } from "./MoneyText";

interface DebtItemProps {
  item: Debt;
  onEdit: () => void;
  onDelete: () => void;
  onRepay: () => void;
}

export function DebtItem({ item, onEdit, onDelete, onRepay }: DebtItemProps) {
  const paidAmount = item.paidAmount || 0;
  const remaining =
    typeof item.remaining === "number" ? item.remaining : Math.max(item.amount - paidAmount, 0);
  const isSettled = remaining <= 0;
  const tone = item.role === "debtor" ? "income" : "expense";

  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.mainInfo}>
          <Text style={styles.person}>{item.personId.name}</Text>
          <Text style={styles.role}>{debtRoleLabel[item.role]}</Text>
        </View>
        <MoneyText value={item.amount} variant={tone} style={styles.amount} />
      </View>
      <Text style={styles.meta}>{formatDateVN(item.debtDate)}</Text>
      {paidAmount > 0 ? (
        <View style={styles.remainingRow}>
          <Text style={styles.remainingLabel}>{isSettled ? "Đã trả xong" : "Còn lại"}</Text>
          {isSettled ? null : (
            <MoneyText value={remaining} variant={tone} style={styles.remainingValue} />
          )}
        </View>
      ) : null}
      <Text style={styles.note}>{item.note || "Không có ghi chú"}</Text>
      <View style={styles.actions}>
        {isSettled ? null : (
          <AppButton
            title="Trả nợ"
            icon="cash-outline"
            variant="primary"
            onPress={onRepay}
            style={styles.actionButton}
          />
        )}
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
  person: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  role: {
    color: colors.muted,
    fontSize: 13
  },
  amount: {
    fontSize: 18
  },
  meta: {
    color: colors.muted,
    fontSize: 13
  },
  remainingRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between"
  },
  remainingLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700"
  },
  remainingValue: {
    fontSize: 15
  },
  note: {
    color: colors.muted,
    fontSize: 14
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  actionButton: {
    flexBasis: "30%",
    flexGrow: 1
  }
});
