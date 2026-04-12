import { StyleSheet, Text, View } from "react-native";

import { Debt } from "../types";
import { formatDateVN } from "../utils/date";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { MoneyText } from "./MoneyText";

interface DebtItemProps {
  item: Debt;
  onEdit: () => void;
  onDelete: () => void;
}

const roleLabel = {
  debtor: "Nguoi khac no ban",
  creditor: "Ban no nguoi khac"
};

export function DebtItem({ item, onEdit, onDelete }: DebtItemProps) {
  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.mainInfo}>
          <Text style={styles.person}>{item.personId.name}</Text>
          <Text style={styles.role}>{roleLabel[item.role]}</Text>
        </View>
        <MoneyText
          value={item.amount}
          variant={item.role === "debtor" ? "income" : "expense"}
          style={styles.amount}
        />
      </View>
      <Text style={styles.meta}>{formatDateVN(item.debtDate)}</Text>
      <Text style={styles.note}>{item.note || "Khong co ghi chu"}</Text>
      <View style={styles.actions}>
        <AppButton title="Sua" variant="secondary" onPress={onEdit} style={styles.actionButton} />
        <AppButton title="Xoa" variant="danger" onPress={onDelete} style={styles.actionButton} />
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
    fontSize: 16,
    fontWeight: "700"
  },
  role: {
    color: "#667085",
    fontSize: 13
  },
  amount: {
    fontSize: 18
  },
  meta: {
    color: "#667085",
    fontSize: 13
  },
  note: {
    color: "#475467",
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
