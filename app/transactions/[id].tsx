import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { NotFound } from "@/src/components/NotFound";
import { Button } from "@/src/components/ui/Button";
import { ListGroup, ListRow } from "@/src/components/ui/ListGroup";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { useTransactionStore } from "@/src/store/useTransactionStore";
import { colors, radius, spacing } from "@/src/theme";
import { formatDateLong } from "@/src/utils/date";
import { categoryTypeLabel } from "@/src/utils/labels";
import { formatMoney } from "@/src/utils/money";
import { firstParam } from "@/src/utils/params";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";
import { categoryName, transactionType } from "@/src/utils/transactions";

export default function TransactionDetailScreen() {
  const id = firstParam(useLocalSearchParams<{ id: string }>().id) ?? "";
  // Đọc từ cache theo id → mở từ bất kỳ màn nào (Tổng quan, Thu chi...) đều tìm thấy.
  const item = useTransactionStore((state) => state.byId[id]);
  const loading = useTransactionStore((state) => state.loading);
  const remove = useTransactionStore((state) => state.remove);

  if (!item) {
    return <NotFound loading={loading} title="Không tìm thấy giao dịch" />;
  }

  const type = transactionType(item);
  const income = type === "income";

  const onDelete = () =>
    confirmDestructive({
      title: "Xóa giao dịch?",
      message: `${categoryName(item)} · ${formatMoney(item.amount)} đ`,
      onConfirm: () => {
        remove(item._id)
          .then(() => {
            showSuccess("Đã xóa giao dịch");
            router.back();
          })
          .catch((error) => showError(errorMessage(error, "Không thể xóa giao dịch")));
      }
    });

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={[styles.icon, { backgroundColor: income ? colors.incomeSoft : colors.expenseSoft }]}>
          <Ionicons name={income ? "arrow-down" : "arrow-up"} size={26} color={income ? colors.income : colors.expense} />
        </View>
        <Text style={styles.category}>{categoryName(item)}</Text>
        <MoneyText value={item.amount} tone={type} prefix={income ? "+" : "-"} style={styles.amount} />
      </View>

      <ListGroup>
        <ListRow icon="calendar-outline" title="Ngày" right={<Text style={styles.value}>{formatDateLong(item.date)}</Text>} />
        <ListRow
          icon={income ? "trending-up" : "trending-down"}
          iconColor={income ? colors.income : colors.expense}
          iconBackground={income ? colors.incomeSoft : colors.expenseSoft}
          title="Loại"
          right={<Text style={styles.value}>{categoryTypeLabel[type]}</Text>}
        />
      </ListGroup>

      <View style={styles.noteCard}>
        <Text style={styles.noteLabel}>Ghi chú</Text>
        <Text style={[styles.note, !item.note && styles.noteEmpty]}>{item.note || "Không có ghi chú"}</Text>
      </View>

      <View style={styles.actions}>
        <Button
          title="Sửa giao dịch"
          icon="create-outline"
          onPress={() => router.push({ pathname: "/transactions/[id]/edit", params: { id: item._id } })}
        />
        <Button title="Xóa giao dịch" icon="trash-outline" variant="dangerTinted" onPress={onDelete} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    backgroundColor: colors.background,
    flex: 1
  },
  content: {
    gap: spacing.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2
  },
  hero: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.lg
  },
  icon: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 60,
    justifyContent: "center",
    width: 60
  },
  category: {
    color: colors.textSecondary,
    fontSize: 17,
    fontWeight: "600"
  },
  amount: {
    fontSize: 36,
    fontWeight: "800"
  },
  value: {
    color: colors.textSecondary,
    fontSize: 15
  },
  noteCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: 6,
    padding: spacing.lg
  },
  noteLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  note: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 22
  },
  noteEmpty: {
    color: colors.placeholder
  },
  actions: {
    gap: spacing.md
  }
});
