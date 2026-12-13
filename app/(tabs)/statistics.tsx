import { useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { getApiErrorMessage } from "@/src/api/client";
import { fetchTransactions } from "@/src/api/transactions";
import { CategoryBreakdown } from "@/src/components/CategoryBreakdown";
import { BarGroup, GroupedBarChart } from "@/src/components/GroupedBarChart";
import { Card } from "@/src/components/ui/Card";
import { ErrorBanner } from "@/src/components/ui/ErrorBanner";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { MonthSwitcher } from "@/src/components/ui/MonthSwitcher";
import { Screen } from "@/src/components/ui/Screen";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useRefreshing } from "@/src/hooks/useRefreshing";
import { colors, spacing } from "@/src/theme";
import { CategoryType, Transaction } from "@/src/types";
import { getCurrentMonthYear, getDaysInMonth, MonthYear, toISODate } from "@/src/utils/date";
import { formatMoney } from "@/src/utils/money";
import { summarize } from "@/src/utils/transactions";

type Mode = "year" | "month";

interface StatPoint extends BarGroup {
  net: number;
}

interface StatResult {
  points: StatPoint[];
  transactions: Transaction[];
}

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

async function loadYear(year: number): Promise<StatResult> {
  const results = await Promise.all(MONTHS.map((month) => fetchTransactions(year, month)));
  return {
    points: results.map((items, index) => ({ key: String(index + 1), label: `T${index + 1}`, ...summarize(items) })),
    transactions: results.flat()
  };
}

async function loadMonth({ year, month }: MonthYear): Promise<StatResult> {
  const transactions = await fetchTransactions(year, month);
  const weekCount = Math.ceil(getDaysInMonth(year, month) / 7);
  const byWeek: Transaction[][] = Array.from({ length: weekCount }, () => []);

  for (const item of transactions) {
    const day = Number(toISODate(item.date).slice(8, 10));
    if (day) {
      byWeek[Math.min(Math.floor((day - 1) / 7), weekCount - 1)].push(item);
    }
  }

  return {
    points: byWeek.map((items, index) => {
      const start = index * 7 + 1;
      const end = Math.min(start + 6, getDaysInMonth(year, month));
      return { key: String(index + 1), label: `${start}-${end}`, ...summarize(items) };
    }),
    transactions
  };
}

function defaultKey(mode: Mode, period: MonthYear, points: StatPoint[]) {
  const now = getCurrentMonthYear();
  if (mode === "year" && period.year === now.year) {
    return String(now.month);
  }
  if (mode === "month" && period.year === now.year && period.month === now.month) {
    return String(Math.floor((new Date().getDate() - 1) / 7) + 1);
  }
  const active = [...points].reverse().find((point) => point.income || point.expense);
  return active?.key ?? points[0]?.key ?? null;
}

export default function StatisticsScreen() {
  const [mode, setMode] = useState<Mode>("year");
  const [period, setPeriod] = useState<MonthYear>(getCurrentMonthYear);
  const [result, setResult] = useState<StatResult>({ points: [], transactions: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [breakdownType, setBreakdownType] = useState<CategoryType>("expense");
  const latestKey = useRef("");

  const load = useFocusFetch(async () => {
    const requestKey = `${mode}-${period.year}-${period.month}`;
    latestKey.current = requestKey;
    setLoading(true);
    setError(null);
    try {
      const next = mode === "year" ? await loadYear(period.year) : await loadMonth(period);
      if (latestKey.current === requestKey) {
        setResult(next);
        setSelectedKey(defaultKey(mode, period, next.points));
      }
    } catch (loadError) {
      if (latestKey.current === requestKey) {
        setError(getApiErrorMessage(loadError, "Không thể tải thống kê"));
      }
    } finally {
      if (latestKey.current === requestKey) {
        setLoading(false);
      }
    }
  }, [mode, period.year, period.month]);
  const { refreshing, onRefresh } = useRefreshing(load);

  const totals = summarize(result.transactions);
  const selected = result.points.find((point) => point.key === selectedKey) ?? null;
  const activeMonths = result.points.filter((point) => point.expense > 0).length || 1;
  const avgExpense = totals.expense / (mode === "year" ? activeMonths : Math.max(result.points.length, 1));
  const savingRate = totals.income > 0 ? Math.round((totals.net / totals.income) * 100) : null;

  return (
    <Screen title="Thống kê" subtitle="Phân tích thu chi theo thời gian" refreshing={refreshing} onRefresh={onRefresh}>
      <SegmentedControl
        value={mode}
        onChange={setMode}
        options={[
          { value: "year", label: "Theo năm" },
          { value: "month", label: "Theo tháng" }
        ]}
      />
      <MonthSwitcher value={period} onChange={setPeriod} yearOnly={mode === "year"} />

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      <Card style={styles.totals}>
        <TotalCell label="Tổng thu" value={totals.income} tone="income" />
        <TotalCell label="Tổng chi" value={totals.expense} tone="expense" />
        <TotalCell label="Cân đối" value={totals.net} tone="auto" signed />
      </Card>

      <View style={styles.insights}>
        <Card style={styles.insight}>
          <Text style={styles.insightLabel}>{mode === "year" ? "Chi TB / tháng" : "Chi TB / tuần"}</Text>
          <Text style={styles.insightValue} numberOfLines={1} adjustsFontSizeToFit>
            {formatMoney(avgExpense)} đ
          </Text>
        </Card>
        <Card style={styles.insight}>
          <Text style={styles.insightLabel}>Tỷ lệ tiết kiệm</Text>
          <Text
            style={[
              styles.insightValue,
              savingRate !== null && { color: savingRate >= 0 ? colors.income : colors.expense }
            ]}
          >
            {savingRate === null ? "—" : `${savingRate}%`}
          </Text>
        </Card>
      </View>

      <Card style={styles.chartCard}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Biểu đồ thu chi</Text>
            <Text style={styles.cardSubtitle}>{mode === "year" ? "Theo từng tháng" : "Theo tuần (ngày trong tháng)"}</Text>
          </View>
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
        </View>

        {selected ? (
          <View style={styles.detail}>
            <Text style={styles.detailTitle}>{mode === "year" ? `Tháng ${selected.key}` : `Ngày ${selected.label}`}</Text>
            <View style={styles.detailRow}>
              <DetailCell label="Thu" value={selected.income} tone="income" />
              <DetailCell label="Chi" value={selected.expense} tone="expense" />
              <DetailCell label="Chênh lệch" value={selected.net} tone="auto" signed />
            </View>
          </View>
        ) : null}

        <GroupedBarChart data={result.points} selectedKey={selectedKey} onSelect={setSelectedKey} />

        <View style={styles.legend}>
          <Legend color={colors.income} label="Thu" />
          <Legend color={colors.expense} label="Chi" />
        </View>
      </Card>

      <Card style={styles.chartCard}>
        <Text style={styles.cardTitle}>Theo danh mục</Text>
        <SegmentedControl
          value={breakdownType}
          onChange={setBreakdownType}
          options={[
            { value: "expense", label: "Khoản chi", activeColor: colors.expense },
            { value: "income", label: "Khoản thu", activeColor: colors.income }
          ]}
        />
        <CategoryBreakdown transactions={result.transactions} type={breakdownType} />
      </Card>
    </Screen>
  );
}

function TotalCell({ label, value, tone, signed }: { label: string; value: number; tone: "income" | "expense" | "auto"; signed?: boolean }) {
  return (
    <View style={styles.totalCell}>
      <Text style={styles.totalLabel}>{label}</Text>
      <MoneyText value={value} tone={tone} signed={signed} style={styles.totalValue} />
    </View>
  );
}

function DetailCell({ label, value, tone, signed }: { label: string; value: number; tone: "income" | "expense" | "auto"; signed?: boolean }) {
  return (
    <View style={styles.detailCell}>
      <Text style={styles.detailLabel}>{label}</Text>
      <MoneyText value={value} tone={tone} signed={signed} style={styles.detailValue} />
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  totals: {
    gap: spacing.md
  },
  totalCell: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  totalLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: "600"
  },
  totalValue: {
    fontSize: 18,
    maxWidth: "60%"
  },
  insights: {
    flexDirection: "row",
    gap: spacing.md
  },
  insight: {
    flex: 1,
    gap: 4
  },
  insightLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700"
  },
  insightValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  chartCard: {
    gap: spacing.lg
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800"
  },
  cardSubtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 2
  },
  detail: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    gap: spacing.sm,
    padding: spacing.md
  },
  detailTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800"
  },
  detailRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  detailCell: {
    flex: 1,
    gap: 2
  },
  detailLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  },
  detailValue: {
    fontSize: 14
  },
  legend: {
    flexDirection: "row",
    gap: spacing.lg,
    justifyContent: "center"
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6
  },
  legendDot: {
    borderRadius: 5,
    height: 10,
    width: 10
  },
  legendText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "600"
  }
});
