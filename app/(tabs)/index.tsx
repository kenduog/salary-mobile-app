import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { DimensionValue, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { BalanceAdjustDialog } from "@/src/components/BalanceAdjustDialog";
import { FilterMonthYear } from "@/src/components/FilterMonthYear";
import { LoadingView } from "@/src/components/LoadingView";
import { MoneyText } from "@/src/components/MoneyText";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useDashboard } from "@/src/hooks/useDashboard";
import { useTransactions } from "@/src/hooks/useTransactions";
import { getCurrentMonthYear } from "@/src/utils/date";
import { showError, showSuccess } from "@/src/utils/toast";

export default function DashboardScreen() {
  const [filter, setFilter] = useState(getCurrentMonthYear());
  const [adjustVisible, setAdjustVisible] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const { data, loading, error, adjust } = useDashboard(filter.month, filter.year);
  const { data: transactions, fetchData: refetchTransactions } = useTransactions(
    filter.month,
    filter.year
  );
  const transactionItems = Array.isArray(transactions) ? transactions : [];

  const handleAdjust = (target: number) => {
    setAdjusting(true);
    void adjust(target)
      .then((result) => {
        setAdjustVisible(false);
        void refetchTransactions(filter.year, filter.month);
        showSuccess(
          result.adjustment === 0
            ? "Số dư đã khớp, không cần điều chỉnh"
            : "Đã cân bằng số dư"
        );
      })
      .catch((adjustError) =>
        showError(adjustError instanceof Error ? adjustError.message : "Không thể cân bằng số dư")
      )
      .finally(() => setAdjusting(false));
  };

  const chartIncome =
    data?.totalIncome ??
    transactionItems
      .filter((item) => item.categoryId.type === "income")
      .reduce((total, item) => total + item.amount, 0);
  const chartExpense =
    data?.totalExpense ??
    transactionItems
      .filter((item) => item.categoryId.type === "expense")
      .reduce((total, item) => total + item.amount, 0);
  const chartTotal = Math.max(chartIncome + chartExpense, 1);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Tổng quan tài chính"
        subtitle={`Tháng ${filter.month} năm ${filter.year}`}
      />

      <FilterMonthYear
        month={filter.month}
        year={filter.year}
        onChange={(month, year) => setFilter({ month, year })}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !data ? <LoadingView /> : null}

      <AppCard style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <View>
            <Text style={styles.cardLabel}>Số dư hiện tại</Text>
            <Text style={styles.cardHint}>Số dư đầu kỳ cộng dồn thu chi</Text>
          </View>
          <View style={styles.balanceIcon}>
            <Ionicons name="wallet-outline" size={20} color={colors.primary} />
          </View>
        </View>
        <MoneyText value={data?.cumulativeBalance ?? 0} style={styles.balanceValue} />
        <View style={styles.balanceBreakdown}>
          <BalanceLine title="Số dư đầu kỳ" value={data?.openingBalance ?? 0} />
          <BalanceLine title="Cân đối tháng" value={data?.balance ?? 0} />
        </View>
        <AppButton
          title="Cân bằng số dư"
          icon="sync-outline"
          variant="secondary"
          onPress={() => setAdjustVisible(true)}
        />
      </AppCard>

      <View style={styles.grid}>
        <MetricCard
          title="Tổng thu"
          value={data?.totalIncome ?? 0}
          tone="income"
          icon="trending-up-outline"
        />
        <MetricCard
          title="Tổng chi"
          value={data?.totalExpense ?? 0}
          tone="expense"
          icon="trending-down-outline"
        />
      </View>

      <AppCard style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>Biểu đồ thu chi</Text>
          <Text style={styles.chartSubtitle}>Trong tháng {filter.month}</Text>
        </View>
        <ChartRow
          label="Thu"
          value={chartIncome}
          color={colors.income}
          softColor={colors.incomeSoft}
          percent={(chartIncome / chartTotal) * 100}
        />
        <ChartRow
          label="Chi"
          value={chartExpense}
          color={colors.expense}
          softColor={colors.expenseSoft}
          percent={(chartExpense / chartTotal) * 100}
        />
      </AppCard>

      <AppCard style={styles.debtCard}>
        <Text style={styles.chartTitle}>Công nợ</Text>
        <DebtLine title="Người khác nợ bạn" value={data?.totalPeopleOweYou ?? 0} tone="income" />
        <DebtLine title="Bạn nợ người khác" value={data?.totalYouOweOthers ?? 0} tone="expense" />
        <DebtLine title="Chênh lệch công nợ" value={data?.debtNet ?? 0} tone="neutral" />
      </AppCard>

      <BalanceAdjustDialog
        visible={adjustVisible}
        currentBalance={data?.cumulativeBalance ?? 0}
        submitting={adjusting}
        onConfirm={handleAdjust}
        onClose={() => setAdjustVisible(false)}
      />
    </ScrollView>
  );
}

interface MetricCardProps {
  title: string;
  value: number;
  tone: "income" | "expense";
  icon: keyof typeof Ionicons.glyphMap;
}

function MetricCard({ title, value, tone, icon }: MetricCardProps) {
  const color = tone === "income" ? colors.income : colors.expense;
  const softColor = tone === "income" ? colors.incomeSoft : colors.expenseSoft;

  return (
    <AppCard style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <Text style={styles.metricTitle}>{title}</Text>
        <View style={[styles.metricIcon, { backgroundColor: softColor }]}>
          <Ionicons name={icon} size={16} color={color} />
        </View>
      </View>
      <MoneyText value={value} variant={tone} style={styles.metricValue} />
    </AppCard>
  );
}

interface ChartRowProps {
  label: string;
  value: number;
  color: string;
  softColor: string;
  percent: number;
}

function ChartRow({ label, value, color, softColor, percent }: ChartRowProps) {
  const width = `${Math.max(percent, value > 0 ? 6 : 0)}%` as DimensionValue;

  return (
    <View style={styles.chartRow}>
      <View style={styles.chartRowHeader}>
        <Text style={styles.chartLabel}>{label}</Text>
        <MoneyText value={value} style={[styles.chartValue, { color }]} />
      </View>
      <View style={[styles.track, { backgroundColor: softColor }]}>
        <View style={[styles.bar, { backgroundColor: color, width }]} />
      </View>
    </View>
  );
}

interface BalanceLineProps {
  title: string;
  value: number;
}

function BalanceLine({ title, value }: BalanceLineProps) {
  return (
    <View style={styles.balanceLine}>
      <Text style={styles.balanceLineTitle}>{title}</Text>
      <MoneyText value={value} style={styles.balanceLineValue} />
    </View>
  );
}

interface DebtLineProps {
  title: string;
  value: number;
  tone: "income" | "expense" | "neutral";
}

function DebtLine({ title, value, tone }: DebtLineProps) {
  return (
    <View style={styles.debtLine}>
      <Text style={styles.debtTitle}>{title}</Text>
      <MoneyText value={value} variant={tone} style={styles.debtValue} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  error: {
    color: colors.danger,
    fontSize: 14
  },
  balanceCard: {
    gap: 18,
    padding: 18
  },
  balanceHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between"
  },
  balanceIcon: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  cardLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800"
  },
  cardHint: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 3
  },
  balanceValue: {
    fontSize: 32
  },
  balanceBreakdown: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: 10,
    paddingTop: 14
  },
  balanceLine: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between"
  },
  balanceLineTitle: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  balanceLineValue: {
    fontSize: 16
  },
  grid: {
    flexDirection: "row",
    gap: 12
  },
  metricCard: {
    flex: 1,
    gap: 18,
    minHeight: 118
  },
  metricHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between"
  },
  metricTitle: {
    color: colors.muted,
    flex: 1,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  metricIcon: {
    alignItems: "center",
    borderRadius: 8,
    flexShrink: 0,
    height: 32,
    justifyContent: "center",
    width: 32
  },
  metricValue: {
    fontSize: 24
  },
  chartCard: {
    gap: 18
  },
  chartHeader: {
    gap: 3
  },
  chartTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800"
  },
  chartSubtitle: {
    color: colors.muted,
    fontSize: 13
  },
  chartRow: {
    gap: 8
  },
  chartRowHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  chartLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700"
  },
  chartValue: {
    fontSize: 15
  },
  track: {
    borderRadius: 999,
    height: 12,
    overflow: "hidden"
  },
  bar: {
    borderRadius: 999,
    height: "100%"
  },
  debtCard: {
    gap: 14
  },
  debtLine: {
    alignItems: "center",
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingTop: 12
  },
  debtTitle: {
    color: colors.muted,
    flex: 1,
    fontSize: 14,
    fontWeight: "700"
  },
  debtValue: {
    fontSize: 16
  }
});
