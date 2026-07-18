import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useState } from "react";

import { AppButton } from "@/src/components/AppButton";
import { DebtItem } from "@/src/components/DebtItem";
import { EmptyState } from "@/src/components/EmptyState";
import { LoadingView } from "@/src/components/LoadingView";
import { RepayDebtDialog } from "@/src/components/RepayDebtDialog";
import { SectionTitle } from "@/src/components/SectionTitle";
import { SummaryCard } from "@/src/components/SummaryCard";
import { colors } from "@/src/constants/colors";
import { useDebts } from "@/src/hooks/useDebts";
import { Debt, DebtRole } from "@/src/types";
import { debtRoleLabel } from "@/src/utils/labels";
import { showError, showSuccess } from "@/src/utils/toast";

type RoleFilter = DebtRole | "all";

export default function DebtsScreen() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [repayTarget, setRepayTarget] = useState<Debt | null>(null);
  const [repaying, setRepaying] = useState(false);
  const { data, loading, error, removeItem, repayItem } = useDebts();
  const debtItems = Array.isArray(data) ? data : [];

  const items = [...debtItems]
    .filter((item) => roleFilter === "all" || item.role === roleFilter)
    .sort((a, b) => new Date(b.debtDate).getTime() - new Date(a.debtDate).getTime());

  const debtorTotal = debtItems
    .filter((item) => item.role === "debtor")
    .reduce((total, item) => total + item.amount, 0);
  const creditorTotal = debtItems
    .filter((item) => item.role === "creditor")
    .reduce((total, item) => total + item.amount, 0);

  const handleDelete = (id: string) => {
    Alert.alert("Xóa công nợ", "Bạn có chắc muốn xóa công nợ này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => showSuccess("Đã xóa công nợ"))
            .catch((deleteError) =>
              showError(deleteError instanceof Error ? deleteError.message : "Không thể xóa công nợ")
            );
        }
      }
    ]);
  };

  const handleConfirmRepay = (amount: number) => {
    if (!repayTarget) {
      return;
    }

    setRepaying(true);
    void repayItem(repayTarget._id, { amount })
      .then(() => {
        setRepayTarget(null);
        showSuccess("Đã ghi nhận trả nợ và tạo giao dịch");
      })
      .catch((repayError) =>
        showError(repayError instanceof Error ? repayError.message : "Không thể ghi nhận trả nợ")
      )
      .finally(() => setRepaying(false));
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Công nợ" subtitle="Theo dõi nợ phải thu và nợ phải trả" />
      <AppButton title="Thêm công nợ" icon="add" onPress={() => router.push("/debts/create")} />

      <View style={styles.grid}>
        <SummaryCard title="Người khác nợ bạn" value={debtorTotal} variant="income" />
        <SummaryCard title="Bạn nợ người khác" value={creditorTotal} variant="expense" />
      </View>
      <SummaryCard title="Chênh lệch" value={debtorTotal - creditorTotal} />

      <View style={styles.filterRow}>
        <AppButton
          title="Tất cả"
          variant={roleFilter === "all" ? "primary" : "secondary"}
          onPress={() => setRoleFilter("all")}
          style={styles.filterButton}
        />
        <AppButton
          title={debtRoleLabel.debtor}
          variant={roleFilter === "debtor" ? "primary" : "secondary"}
          onPress={() => setRoleFilter("debtor")}
          style={styles.filterButton}
        />
        <AppButton
          title={debtRoleLabel.creditor}
          variant={roleFilter === "creditor" ? "primary" : "secondary"}
          onPress={() => setRoleFilter("creditor")}
          style={styles.filterButton}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !items.length ? <LoadingView /> : null}

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <DebtItem
              key={item._id}
              item={item}
              onEdit={() => router.push({ pathname: "/debts/[id]", params: { id: item._id } })}
              onDelete={() => handleDelete(item._id)}
              onRepay={() => setRepayTarget(item)}
            />
          ))
        ) : (
          <EmptyState
            title="Chưa có công nợ"
            description="Thêm công nợ mới để theo dõi ai đang nợ bạn và bạn đang nợ ai."
          />
        )}
      </View>

      <RepayDebtDialog
        debt={repayTarget}
        submitting={repaying}
        onConfirm={handleConfirmRepay}
        onClose={() => setRepayTarget(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  grid: {
    flexDirection: "row",
    gap: 16
  },
  filterRow: {
    flexDirection: "row",
    gap: 12
  },
  filterButton: {
    flex: 1
  },
  error: {
    color: colors.danger
  },
  list: {
    gap: 12
  }
});
