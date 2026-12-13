import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BalanceAdjustSheet } from "@/src/components/BalanceAdjustSheet";
import { TransactionRow } from "@/src/components/TransactionRow";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorBanner } from "@/src/components/ui/ErrorBanner";
import { IconButton } from "@/src/components/ui/IconButton";
import { ListGroup } from "@/src/components/ui/ListGroup";
import { LoadingView } from "@/src/components/ui/LoadingView";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { MonthSwitcher } from "@/src/components/ui/MonthSwitcher";
import { ProgressBar } from "@/src/components/ui/ProgressBar";
import { Screen } from "@/src/components/ui/Screen";
import { SectionHeader } from "@/src/components/ui/SectionHeader";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useRefreshing } from "@/src/hooks/useRefreshing";
import { useDashboardStore } from "@/src/store/useDashboardStore";
import { useTransactionStore } from "@/src/store/useTransactionStore";
import { colors, radius, spacing } from "@/src/theme";
import { getCurrentMonthYear, MonthYear } from "@/src/utils/date";
import { formatMoney, formatSignedMoney } from "@/src/utils/money";
import { errorMessage, showError, showSuccess } from "@/src/utils/toast";
import { sortNewestFirst, summarize } from "@/src/utils/transactions";

export default function DashboardScreen() {
  const [period, setPeriod] = useState<MonthYear>(getCurrentMonthYear);
  const [adjustVisible, setAdjustVisible] = useState(false);
  const [adjusting, setAdjusting] = useState(false);

  const data = useDashboardStore((state) => state.data);
  const loading = useDashboardStore((state) => state.loading);
  const error = useDashboardStore((state) => state.error);
  const fetchDashboard = useDashboardStore((state) => state.fetch);
  const adjust = useDashboardStore((state) => state.adjust);
  const transactions = useTransactionStore((state) => state.items);
  const fetchTransactions = useTransactionStore((state) => state.fetch);

  const load = useFocusFetch(
    () => Promise.all([fetchDashboard(period), fetchTransactions(period)]),
    [period.month, period.year]
  );
  const { refreshing, onRefresh } = useRefreshing(load);

  const local = summarize(transactions);
  const income = data?.totalIncome ?? local.income;
  const expense = data?.totalExpense ?? local.expense;
  const spentRatio = income > 0 ? expense / income : expense > 0 ? 1 : 0;
  const recent = sortNewestFirst(transactions).slice(0, 5);

  const handleAdjust = async (target: number) => {
    try {
      setAdjusting(true);
      const result = await adjust(target);
      setAdjustVisible(false);
      void fetchTransactions(period);
      showSuccess(result.adjustment === 0 ? "Số dư đã khớp" : "Đã cân bằng số dư");
    } catch (adjustError) {
      showError(errorMessage(adjustError, "Không thể cân bằng số dư"));
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <Screen
      title="Tổng quan"
      subtitle="Quản lý thu chi cá nhân"
      refreshing={refreshing}
      onRefresh={onRefresh}
      right={
        <IconButton
          icon="add"
          accessibilityLabel="Thêm giao dịch"
          color={colors.white}
          background={colors.primary}
          onPress={() => router.push("/transactions/create")}
        />
      }
    >
      <MonthSwitcher value={period} onChange={setPeriod} />

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={styles.heroLabel}>Số dư hiện tại</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setAdjustVisible(true)}
            style={({ pressed }) => [styles.adjustButton, pressed && styles.pressed]}
          >
            <Ionicons name="sync" size={14} color={colors.white} />
            <Text style={styles.adjustText}>Cân bằng</Text>
          </Pressable>
        </View>
        {loading && !data ? (
          <View style={styles.heroLoading}>
            <LoadingView />
          </View>
        ) : (
          <MoneyText value={data?.cumulativeBalance ?? 0} style={styles.heroValue} />
        )}
        <View style={styles.heroRow}>
          <View style={styles.heroCell}>
            <Text style={styles.heroCellLabel}>Đầu kỳ</Text>
            <Text style={styles.heroCellValue} numberOfLines={1} adjustsFontSizeToFit>
              {formatMoney(data?.openingBalance ?? 0)} đ
            </Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroCell}>
            <Text style={styles.heroCellLabel}>Trong tháng</Text>
            <Text style={styles.heroCellValue} numberOfLines={1} adjustsFontSizeToFit>
              {formatSignedMoney(data?.balance ?? income - expense)} đ
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.tiles}>
        <StatTile label="Thu" value={income} icon="arrow-down" tone="income" />
        <StatTile label="Chi" value={expense} icon="arrow-up" tone="expense" />
      </View>

      {income > 0 || expense > 0 ? (
        <Card style={styles.ratioCard}>
          <View style={styles.ratioHeader}>
            <Text style={styles.ratioTitle}>Tỷ lệ chi tiêu</Text>
            <Text style={[styles.ratioValue, spentRatio > 1 && { color: colors.expense }]}>
              {income > 0 ? `${Math.round(spentRatio * 100)}% thu nhập` : "Chưa có thu nhập"}
            </Text>
          </View>
          <ProgressBar
            progress={spentRatio}
            color={spentRatio > 0.9 ? colors.expense : spentRatio > 0.7 ? colors.warning : colors.primary}
            track={colors.surfaceMuted}
            height={10}
          />
          <Text style={styles.ratioHint}>
            {spentRatio > 1
              ? `Chi vượt thu ${formatMoney(expense - income)} đ`
              : `Còn dư ${formatMoney(income - expense)} đ trong tháng`}
          </Text>
        </Card>
      ) : null}

      <SectionHeader
        title="Giao dịch gần đây"
        right={
          <Pressable accessibilityRole="button" onPress={() => router.navigate("/transactions")} hitSlop={8}>
            <Text style={styles.link}>Xem tất cả</Text>
          </Pressable>
        }
      />
      {recent.length ? (
        <ListGroup>
          {recent.map((item) => (
            <TransactionRow
              key={item._id}
              item={item}
              showDate
              onPress={() => router.push({ pathname: "/transactions/[id]", params: { id: item._id } })}
            />
          ))}
        </ListGroup>
      ) : (
        <Card>
          <EmptyState
            icon="receipt-outline"
            title="Chưa có giao dịch"
            description="Ghi lại khoản thu chi đầu tiên của tháng."
            actionTitle="Thêm giao dịch"
            onAction={() => router.push("/transactions/create")}
          />
        </Card>
      )}

      <SectionHeader title="Công nợ" />
      <Pressable accessibilityRole="button" onPress={() => router.navigate("/debts")}>
        {({ pressed }) => (
          <Card style={[styles.debtCard, pressed && styles.pressedCard]}>
            <DebtLine label="Người khác nợ bạn" value={data?.totalPeopleOweYou ?? 0} tone="income" />
            <DebtLine label="Bạn nợ người khác" value={data?.totalYouOweOthers ?? 0} tone="expense" />
            <View style={styles.debtDivider} />
            <DebtLine label="Chênh lệch" value={data?.debtNet ?? 0} tone="neutral" bold />
          </Card>
        )}
      </Pressable>

      <BalanceAdjustSheet
        visible={adjustVisible}
        submitting={adjusting}
        onConfirm={(target) => void handleAdjust(target)}
        onClose={() => setAdjustVisible(false)}
      />
    </Screen>
  );
}

function StatTile({
  label,
  value,
  icon,
  tone
}: {
  label: string;
  value: number;
  icon: "arrow-down" | "arrow-up";
  tone: "income" | "expense";
}) {
  const color = tone === "income" ? colors.income : colors.expense;
  const soft = tone === "income" ? colors.incomeSoft : colors.expenseSoft;
  return (
    <Card style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: soft }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={styles.tileLabel}>{label}</Text>
      <MoneyText value={value} tone={tone} style={styles.tileValue} />
    </Card>
  );
}

function DebtLine({
  label,
  value,
  tone,
  bold
}: {
  label: string;
  value: number;
  tone: "income" | "expense" | "neutral";
  bold?: boolean;
}) {
  return (
    <View style={styles.debtLine}>
      <Text style={[styles.debtLabel, bold && styles.debtLabelBold]}>{label}</Text>
      <MoneyText value={value} tone={tone} style={styles.debtValue} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    gap: spacing.md,
    padding: spacing.xl
  },
  heroTop: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  heroLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    fontWeight: "700"
  },
  adjustButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  adjustText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "700"
  },
  pressed: {
    opacity: 0.7
  },
  heroLoading: {
    height: 44,
    justifyContent: "center"
  },
  heroValue: {
    color: colors.white,
    fontSize: 34,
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
  tiles: {
    flexDirection: "row",
    gap: spacing.md
  },
  tile: {
    flex: 1,
    gap: 6
  },
  tileIcon: {
    alignItems: "center",
    borderRadius: 10,
    height: 30,
    justifyContent: "center",
    width: 30
  },
  tileLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  tileValue: {
    fontSize: 19
  },
  ratioCard: {
    gap: spacing.sm
  },
  ratioHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  ratioTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  ratioValue: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "700"
  },
  ratioHint: {
    color: colors.muted,
    fontSize: 13
  },
  link: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700"
  },
  debtCard: {
    gap: spacing.md
  },
  pressedCard: {
    opacity: 0.85
  },
  debtLine: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  debtLabel: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 15
  },
  debtLabelBold: {
    color: colors.text,
    fontWeight: "700"
  },
  debtValue: {
    fontSize: 16,
    maxWidth: "50%"
  },
  debtDivider: {
    backgroundColor: colors.border,
    height: StyleSheet.hairlineWidth
  }
});
