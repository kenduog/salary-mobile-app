import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { DebtCard } from "@/src/components/DebtCard";
import { RepaySheet } from "@/src/components/RepaySheet";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorBanner } from "@/src/components/ui/ErrorBanner";
import { IconButton } from "@/src/components/ui/IconButton";
import { LoadingView } from "@/src/components/ui/LoadingView";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { Screen } from "@/src/components/ui/Screen";
import { SectionHeader } from "@/src/components/ui/SectionHeader";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useRefreshing } from "@/src/hooks/useRefreshing";
import { useDebtPersonStore } from "@/src/store/useDebtPersonStore";
import { useDebtStore } from "@/src/store/useDebtStore";
import { useTransactionStore } from "@/src/store/useTransactionStore";
import { colors, spacing } from "@/src/theme";
import { Debt, DebtRole } from "@/src/types";
import { showActionSheet } from "@/src/utils/actionSheet";
import { toISODate } from "@/src/utils/date";
import { debtPersonName, debtRemaining, isDebtSettled } from "@/src/utils/debts";
import { formatMoney } from "@/src/utils/money";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

type RoleFilter = DebtRole | "all";

export default function DebtsScreen() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [showSettled, setShowSettled] = useState(false);
  const [repayTarget, setRepayTarget] = useState<Debt | null>(null);
  const [repaying, setRepaying] = useState(false);

  const data = useDebtStore((state) => state.data);
  const loaded = useDebtStore((state) => state.loaded);
  const loading = useDebtStore((state) => state.loading);
  const error = useDebtStore((state) => state.error);
  const fetchDebts = useDebtStore((state) => state.fetch);
  const remove = useDebtStore((state) => state.remove);
  const repay = useDebtStore((state) => state.repay);
  const fetchPersons = useDebtPersonStore((state) => state.fetch);
  const upsertTransaction = useTransactionStore((state) => state.upsertLocal);

  const load = useFocusFetch(() => Promise.all([fetchDebts(), fetchPersons()]), []);
  const { refreshing, onRefresh } = useRefreshing(load);

  // Tổng dùng số CÒN LẠI (bản cũ cộng nguyên số tiền gốc nên sai sau khi trả một phần).
  const receivable = data.filter((item) => item.role === "debtor").reduce((sum, item) => sum + debtRemaining(item), 0);
  const payable = data.filter((item) => item.role === "creditor").reduce((sum, item) => sum + debtRemaining(item), 0);

  const visible = data
    .filter((item) => roleFilter === "all" || item.role === roleFilter)
    .sort((a, b) => toISODate(b.debtDate).localeCompare(toISODate(a.debtDate)));
  const active = visible.filter((item) => !isDebtSettled(item));
  const settled = visible.filter(isDebtSettled);

  const openEdit = (item: Debt) => router.push({ pathname: "/debts/[id]", params: { id: item._id } });

  const handleRepay = async (amount: number) => {
    if (!repayTarget) {
      return;
    }
    try {
      setRepaying(true);
      const result = await repay(repayTarget._id, amount);
      if (result.transaction?.categoryId && typeof result.transaction.categoryId === "object") {
        upsertTransaction(result.transaction);
      }
      setRepayTarget(null);
      showSuccess(isDebtSettled(result.debt) ? "Đã tất toán khoản nợ 🎉" : "Đã ghi nhận và tạo giao dịch");
    } catch (repayError) {
      showError(errorMessage(repayError, "Không thể ghi nhận trả nợ"));
    } finally {
      setRepaying(false);
    }
  };

  const openActions = (item: Debt) => {
    showActionSheet(debtPersonName(item), [
      ...(!isDebtSettled(item) ? [{ label: item.role === "debtor" ? "Ghi nhận thu nợ" : "Ghi nhận trả nợ", onPress: () => setRepayTarget(item) }] : []),
      { label: "Sửa", onPress: () => openEdit(item) },
      {
        label: "Xóa",
        destructive: true,
        onPress: () =>
          confirmDestructive({
            title: "Xóa công nợ?",
            message: `${debtPersonName(item)} · ${formatMoney(item.amount)} đ. Các giao dịch trả nợ đã tạo sẽ được giữ lại.`,
            onConfirm: () => {
              remove(item._id)
                .then(() => showSuccess("Đã xóa công nợ"))
                .catch((removeError) => showError(errorMessage(removeError, "Không thể xóa công nợ")));
            }
          })
      }
    ]);
  };

  return (
    <Screen
      title="Công nợ"
      subtitle="Theo dõi khoản cho vay và đi vay"
      refreshing={refreshing}
      onRefresh={onRefresh}
      right={
        <IconButton
          icon="add"
          accessibilityLabel="Thêm công nợ"
          color={colors.white}
          background={colors.primary}
          onPress={() => router.push("/debts/create")}
        />
      }
    >
      <View style={styles.tiles}>
        <Card style={styles.tile}>
          <Text style={styles.tileLabel}>Cần thu về</Text>
          <MoneyText value={receivable} tone="income" style={styles.tileValue} />
        </Card>
        <Card style={styles.tile}>
          <Text style={styles.tileLabel}>Cần trả</Text>
          <MoneyText value={payable} tone="expense" style={styles.tileValue} />
        </Card>
      </View>
      <Card style={styles.netCard}>
        <Text style={styles.netLabel}>Chênh lệch</Text>
        <MoneyText value={receivable - payable} tone="auto" signed style={styles.netValue} />
      </Card>

      <SegmentedControl
        value={roleFilter}
        onChange={setRoleFilter}
        options={[
          { value: "all", label: "Tất cả" },
          { value: "debtor", label: "Cho vay", activeColor: colors.income },
          { value: "creditor", label: "Đi vay", activeColor: colors.expense }
        ]}
      />

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      <SectionHeader title={`Đang theo dõi (${active.length})`} />
      {loading && !loaded ? (
        <LoadingView />
      ) : active.length ? (
        active.map((item) => (
          <DebtCard
            key={item._id}
            item={item}
            onPress={() => openEdit(item)}
            onLongPress={() => openActions(item)}
            onRepay={() => setRepayTarget(item)}
          />
        ))
      ) : (
        <Card>
          <EmptyState
            icon="people-outline"
            title="Không có khoản nợ nào"
            description="Ghi lại khi bạn cho ai đó vay hoặc vay của ai đó."
            actionTitle="Thêm công nợ"
            onAction={() => router.push("/debts/create")}
          />
        </Card>
      )}

      {settled.length ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showSettled }}
            onPress={() => setShowSettled((value) => !value)}
            style={styles.settledToggle}
          >
            <Text style={styles.settledText}>Đã tất toán ({settled.length})</Text>
            <Ionicons name={showSettled ? "chevron-up" : "chevron-down"} size={18} color={colors.muted} />
          </Pressable>
          {showSettled
            ? settled.map((item) => (
                <DebtCard
                  key={item._id}
                  item={item}
                  onPress={() => openEdit(item)}
                  onLongPress={() => openActions(item)}
                  onRepay={() => undefined}
                />
              ))
            : null}
        </>
      ) : null}

      <RepaySheet
        debt={repayTarget}
        submitting={repaying}
        onConfirm={(amount) => void handleRepay(amount)}
        onClose={() => setRepayTarget(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tiles: {
    flexDirection: "row",
    gap: spacing.md
  },
  tile: {
    flex: 1,
    gap: 4
  },
  tileLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  tileValue: {
    fontSize: 19
  },
  netCard: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  netLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: "600"
  },
  netValue: {
    fontSize: 18,
    maxWidth: "60%"
  },
  settledToggle: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm
  },
  settledText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase"
  }
});
