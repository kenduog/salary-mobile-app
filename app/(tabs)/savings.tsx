import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { getDashboard } from "@/src/api/dashboard";
import { AutoAllocateCard } from "@/src/components/AutoAllocateCard";
import { BudgetCard } from "@/src/components/BudgetCard";
import { FundCard } from "@/src/components/FundCard";
import { FundEntrySheet } from "@/src/components/FundEntrySheet";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorBanner } from "@/src/components/ui/ErrorBanner";
import { IconButton } from "@/src/components/ui/IconButton";
import { LoadingView } from "@/src/components/ui/LoadingView";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { Screen } from "@/src/components/ui/Screen";
import { SectionHeader } from "@/src/components/ui/SectionHeader";
import { useBudgets } from "@/src/hooks/useBudgets";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useRefreshing } from "@/src/hooks/useRefreshing";
import { useCategoryStore } from "@/src/store/useCategoryStore";
import { useFundStore } from "@/src/store/useFundStore";
import { colors, radius, spacing } from "@/src/theme";
import { Fund } from "@/src/types";
import { showActionSheet } from "@/src/utils/actionSheet";
import { getCurrentMonthYear } from "@/src/utils/date";
import { formatMoney } from "@/src/utils/money";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function SavingsScreen() {
  const funds = useFundStore((state) => state.data);
  const loaded = useFundStore((state) => state.loaded);
  const loading = useFundStore((state) => state.loading);
  const error = useFundStore((state) => state.error);
  const fetchFunds = useFundStore((state) => state.fetch);
  const addEntry = useFundStore((state) => state.addEntry);
  const remove = useFundStore((state) => state.remove);

  const { statuses: budgets, reload: reloadBudgets } = useBudgets();
  const categories = useCategoryStore((state) => state.data);
  const categoriesLoaded = useCategoryStore((state) => state.loaded);
  const fetchCategories = useCategoryStore((state) => state.fetch);
  const [balance, setBalance] = useState<number | null>(null);
  const [entryTarget, setEntryTarget] = useState<{ fund: Fund; mode: "deposit" | "withdraw" } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useFocusFetch(async () => {
    const { year, month } = getCurrentMonthYear();
    await Promise.all([
      fetchFunds(),
      reloadBudgets(),
      categoriesLoaded ? Promise.resolve() : fetchCategories(),
      getDashboard(year, month)
        .then((data) => setBalance(data?.cumulativeBalance ?? 0))
        .catch(() => setBalance(null))
    ]);
  }, [reloadBudgets, categoriesLoaded, fetchCategories]);
  const { refreshing, onRefresh } = useRefreshing(load);

  const active = funds.filter((fund) => !fund.archived && fund.kind !== "budget");
  const categoryNames = (ids: string[] = []) =>
    ids
      .map((id) => categories.find((category) => category._id === id)?.name)
      .filter(Boolean)
      .join(", ") || "Chưa chọn danh mục";
  const budgetSpent = budgets.reduce((sum, item) => sum + item.spent, 0);
  const budgetLimit = budgets.reduce((sum, item) => sum + item.limit, 0);
  const editFund = (fund: Fund) => router.push({ pathname: "/funds/[id]/edit", params: { id: fund._id } });
  const budgetActions = (fund: Fund) =>
    showActionSheet(fund.name, [
      { label: "Sửa ngân sách", onPress: () => editFund(fund) },
      {
        label: "Xóa ngân sách",
        destructive: true,
        onPress: () =>
          confirmDestructive({
            title: `Xóa ngân sách "${fund.name}"?`,
            message: "Chỉ xóa hạn mức, các giao dịch đã nhập vẫn giữ nguyên.",
            onConfirm: () => {
              remove(fund._id)
                .then(() => showSuccess("Đã xóa ngân sách"))
                .catch((removeError) => showError(errorMessage(removeError, "Không thể xóa")));
            }
          })
      }
    ]);
  const totalSaved = active.reduce((sum, fund) => sum + fund.balance, 0);
  const available = balance === null ? null : balance - totalSaved;
  const totalTarget = active.reduce((sum, fund) => sum + fund.targetAmount, 0);

  const openFund = (fund: Fund) => router.push({ pathname: "/funds/[id]", params: { id: fund._id } });

  const submitEntry = async (amount: number, note: string) => {
    if (!entryTarget) {
      return;
    }
    try {
      setSaving(true);
      await addEntry(entryTarget.fund._id, amount, note);
      setEntryTarget(null);
      showSuccess(amount > 0 ? `Đã nạp ${formatMoney(amount)} đ` : `Đã rút ${formatMoney(-amount)} đ`);
    } catch (entryError) {
      showError(errorMessage(entryError, "Không thể cập nhật quỹ"));
    } finally {
      setSaving(false);
    }
  };

  const openActions = (fund: Fund) =>
    showActionSheet(fund.name, [
      { label: "Nạp vào quỹ", onPress: () => setEntryTarget({ fund, mode: "deposit" }) },
      ...(fund.balance > 0 ? [{ label: "Rút khỏi quỹ", onPress: () => setEntryTarget({ fund, mode: "withdraw" }) }] : []),
      { label: "Sửa quỹ", onPress: () => router.push({ pathname: "/funds/[id]/edit", params: { id: fund._id } }) },
      {
        label: "Xóa quỹ",
        destructive: true,
        onPress: () =>
          confirmDestructive({
            title: `Xóa quỹ "${fund.name}"?`,
            message: "Lịch sử nạp/rút của quỹ sẽ bị xóa. Số dư thu chi không bị ảnh hưởng.",
            onConfirm: () => {
              remove(fund._id)
                .then(() => showSuccess("Đã xóa quỹ"))
                .catch((removeError) => showError(errorMessage(removeError, "Không thể xóa quỹ")));
            }
          })
      }
    ]);

  return (
    <Screen
      title="Tiết kiệm"
      subtitle="Quỹ, mục tiêu và chia tiền"
      refreshing={refreshing}
      onRefresh={onRefresh}
      right={
        <IconButton
          icon="add"
          accessibilityLabel="Tạo quỹ mới"
          color={colors.white}
          background={colors.primary}
          onPress={() => router.push("/funds/create")}
        />
      }
    >
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Đã để dành</Text>
        <MoneyText value={totalSaved} style={styles.heroValue} />
        <View style={styles.heroRow}>
          <View style={styles.heroCell}>
            <Text style={styles.heroCellLabel}>Có thể chi tiêu</Text>
            <Text style={styles.heroCellValue} numberOfLines={1} adjustsFontSizeToFit>
              {available === null ? "—" : `${formatMoney(available)} đ`}
            </Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroCell}>
            <Text style={styles.heroCellLabel}>Tổng mục tiêu</Text>
            <Text style={styles.heroCellValue} numberOfLines={1} adjustsFontSizeToFit>
              {totalTarget ? `${formatMoney(totalTarget)} đ` : "Chưa đặt"}
            </Text>
          </View>
        </View>
      </View>

      {available !== null && available < 0 ? (
        <Card style={styles.warn}>
          <Text style={styles.warnText}>
            Tổng quỹ đang lớn hơn số dư thực tế {formatMoney(-available)} đ. Hãy rút bớt quỹ hoặc cân bằng lại số dư.
          </Text>
        </Card>
      ) : null}

      <SectionHeader
        title={budgets.length ? `Ngân sách tháng này · ${formatMoney(budgetSpent)}/${formatMoney(budgetLimit)} đ` : "Ngân sách tháng này"}
      />
      {budgets.length ? (
        budgets.map((status) => (
          <BudgetCard
            key={status.fund._id}
            status={status}
            categoryNames={categoryNames(status.fund.categoryIds)}
            onPress={() => editFund(status.fund)}
            onLongPress={() => budgetActions(status.fund)}
          />
        ))
      ) : (
        <Card>
          <Text style={styles.budgetEmpty}>
            Đặt hạn mức chi mỗi tháng, ví dụ Tiền ăn 3tr. Mỗi khoản chi Tiền ăn sẽ tự trừ vào, app báo còn bao nhiêu và mỗi ngày nên tiêu tối đa bao nhiêu.
          </Text>
        </Card>
      )}
      <Button
        title="Thêm ngân sách"
        icon="add"
        variant="tinted"
        onPress={() => router.push({ pathname: "/funds/create", params: { kind: "budget" } })}
      />

      <SectionHeader title="Quỹ tiết kiệm" />
      <AutoAllocateCard funds={active} />
      <Button title="Chia tiền vào các quỹ" icon="git-branch-outline" onPress={() => router.push("/funds/allocate")} />

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      <SectionHeader title={`Quỹ của bạn (${active.length})`} />
      {loading && !loaded ? (
        <LoadingView />
      ) : active.length ? (
        active.map((fund) => <FundCard key={fund._id} fund={fund} onPress={() => openFund(fund)} onLongPress={() => openActions(fund)} />)
      ) : (
        <Card>
          <EmptyState
            icon="wallet-outline"
            title="Chưa có quỹ nào"
            description="Tạo quỹ như Quỹ khẩn cấp, Mua xe, Du lịch... hoặc vào Chia tiền để tạo nhanh theo quy tắc 6 hũ."
            actionTitle="Tạo quỹ đầu tiên"
            onAction={() => router.push("/funds/create")}
          />
        </Card>
      )}

      <FundEntrySheet
        fund={entryTarget?.fund ?? null}
        initialMode={entryTarget?.mode}
        submitting={saving}
        onConfirm={(amount, note) => void submitEntry(amount, note)}
        onClose={() => setEntryTarget(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: "#4C1D95",
    borderRadius: radius.xl,
    gap: spacing.md,
    padding: spacing.xl
  },
  heroLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    fontWeight: "700"
  },
  heroValue: {
    color: colors.white,
    fontSize: 32,
    fontWeight: "800"
  },
  heroRow: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: radius.md,
    flexDirection: "row",
    padding: spacing.md
  },
  heroCell: {
    flex: 1,
    gap: 2
  },
  heroDivider: {
    backgroundColor: "rgba(255,255,255,0.25)",
    marginHorizontal: spacing.md,
    width: StyleSheet.hairlineWidth
  },
  heroCellLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    fontWeight: "600"
  },
  heroCellValue: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "700"
  },
  budgetEmpty: {
    color: colors.textSecondary,
    fontSize: 14
  },
  warn: {
    backgroundColor: colors.warningSoft
  },
  warnText: {
    color: colors.warning,
    fontSize: 14,
    fontWeight: "600"
  }
});
