import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { CategoryBreakdown } from "@/src/components/CategoryBreakdown";
import { GroupedBarChart } from "@/src/components/GroupedBarChart";
import { MoneyText } from "@/src/components/MoneyText";
import { SectionTitle } from "@/src/components/SectionTitle";
import { SummaryCard } from "@/src/components/SummaryCard";
import { fetchTransactions } from "@/src/api/transactions";
import { colors } from "@/src/constants/colors";
import { Transaction } from "@/src/types";
import { getCurrentMonthYear, getDaysInMonth, toISODate } from "@/src/utils/date";

type FilterMode = "year" | "month";

interface StatPoint {
  key: string;
  label: string;
  income: number;
  expense: number;
  net: number;
}

const months = Array.from({ length: 12 }, (_, index) => index + 1);

export default function StatisticsScreen() {
  const current = getCurrentMonthYear();
  const isFocused = useIsFocused();
  const [mode, setMode] = useState<FilterMode>("year");
  const [year, setYear] = useState(current.year);
  const [month, setMonth] = useState(current.month);
  const [points, setPoints] = useState<StatPoint[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [breakdownType, setBreakdownType] = useState<"expense" | "income">("expense");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const result =
          mode === "year"
            ? await buildYearPoints(year)
            : await buildMonthPoints(year, month);

        if (!cancelled) {
          setPoints(result.points);
          setTransactions(result.transactions);
          setSelectedKey(pickDefaultKey(result.points));
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Không thể tải thống kê");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [isFocused, mode, month, year]);

  const totals = useMemo(() => {
    const income = points.reduce((sum, point) => sum + point.income, 0);
    const expense = points.reduce((sum, point) => sum + point.expense, 0);

    return { income, expense, balance: income - expense };
  }, [points]);

  const selectedPoint = points.find((point) => point.key === selectedKey) ?? null;

  const title = mode === "year" ? `Năm ${year}` : `T${month} năm ${year}`;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.pageHeader}>
        <View style={styles.pageIcon}>
          <Ionicons name="analytics-outline" size={22} color={colors.primary} />
        </View>
        <SectionTitle title="Thống kê" subtitle="So sánh thu chi theo thời gian và danh mục" />
      </View>

      <AppCard style={styles.filterCard}>
        <View style={styles.segmentRow}>
          <AppButton
            title="Theo năm"
            variant={mode === "year" ? "primary" : "secondary"}
            onPress={() => setMode("year")}
            style={styles.segmentButton}
          />
          <AppButton
            title="Theo tháng"
            variant={mode === "month" ? "primary" : "secondary"}
            onPress={() => setMode("month")}
            style={styles.segmentButton}
          />
        </View>

        <View style={styles.periodRow}>
          <AppButton
            title="Trước"
            icon="chevron-back"
            variant="secondary"
            onPress={() =>
              mode === "year" ? setYear((value) => value - 1) : shiftMonth(-1, setYear, setMonth)
            }
            style={styles.periodButton}
          />
          <View style={styles.periodTextWrap}>
            <Text style={styles.periodTitle}>{title}</Text>
            <Text style={styles.periodSubtitle}>
              {mode === "year" ? "12 tháng trong năm" : `${getDaysInMonth(year, month)} ngày`}
            </Text>
          </View>
          <AppButton
            title="Sau"
            icon="chevron-forward"
            variant="secondary"
            onPress={() =>
              mode === "year" ? setYear((value) => value + 1) : shiftMonth(1, setYear, setMonth)
            }
            style={styles.periodButton}
          />
        </View>
      </AppCard>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.summaryGrid}>
        <SummaryCard title="Tổng thu" value={totals.income} variant="income" />
        <SummaryCard title="Tổng chi" value={totals.expense} variant="expense" />
      </View>
      <SummaryCard title="Cân đối" value={totals.balance} />

      <AppCard style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartTitle}>Biểu đồ thu chi</Text>
            <Text style={styles.chartSubtitle}>
              {mode === "year" ? "Theo từng tháng trong năm" : "Theo tuần trong tháng"}
            </Text>
          </View>
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
        </View>

        {selectedPoint ? (
          <View style={styles.detailBox}>
            <Text style={styles.detailLabel}>{selectedPoint.label}</Text>
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailItemLabel}>Thu</Text>
                <MoneyText value={selectedPoint.income} variant="income" style={styles.detailValue} />
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailItemLabel}>Chi</Text>
                <MoneyText value={selectedPoint.expense} variant="expense" style={styles.detailValue} />
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailItemLabel}>Chênh lệch</Text>
                <MoneyText value={selectedPoint.net} style={styles.detailValue} />
              </View>
            </View>
          </View>
        ) : null}

        <GroupedBarChart
          data={points}
          selectedKey={selectedKey ?? undefined}
          onSelect={setSelectedKey}
        />

        <View style={styles.legendRow}>
          <LegendDot color={colors.income} label="Thu" />
          <LegendDot color={colors.expense} label="Chi" />
        </View>
      </AppCard>

      <AppCard style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartTitle}>
              {breakdownType === "expense" ? "Chi tiêu theo danh mục" : "Thu nhập theo danh mục"}
            </Text>
            <Text style={styles.chartSubtitle}>Danh mục nào nhiều nhất trong kỳ</Text>
          </View>
        </View>
        <View style={styles.segmentRow}>
          <AppButton
            title="Khoản chi"
            variant={breakdownType === "expense" ? "primary" : "secondary"}
            onPress={() => setBreakdownType("expense")}
            style={styles.segmentButton}
          />
          <AppButton
            title="Khoản thu"
            variant={breakdownType === "income" ? "primary" : "secondary"}
            onPress={() => setBreakdownType("income")}
            style={styles.segmentButton}
          />
        </View>
        <CategoryBreakdown transactions={transactions} type={breakdownType} />
      </AppCard>
    </ScrollView>
  );
}

interface StatResult {
  points: StatPoint[];
  transactions: Transaction[];
}

function pickDefaultKey(points: StatPoint[]) {
  const withData = [...points].reverse().find((point) => point.income > 0 || point.expense > 0);
  return withData?.key ?? points[points.length - 1]?.key ?? null;
}

async function buildYearPoints(year: number): Promise<StatResult> {
  const results = await Promise.all(months.map((month) => fetchTransactions(year, month)));

  const points = results.map((transactions, index) => {
    const month = index + 1;
    const summary = summarizeTransactions(transactions);

    return {
      key: String(month),
      label: `T${month}`,
      ...summary
    };
  });

  return { points, transactions: results.flat() };
}

async function buildMonthPoints(year: number, month: number): Promise<StatResult> {
  const transactions = await fetchTransactions(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const weekCount = Math.ceil(daysInMonth / 7);
  const byWeek = new Map<number, Transaction[]>();

  for (const transaction of transactions) {
    const isoDate = toISODate(transaction.date);
    const day = isoDate ? Number(isoDate.slice(8, 10)) : 0;

    if (!day) {
      continue;
    }

    const week = Math.floor((day - 1) / 7) + 1;
    byWeek.set(week, [...(byWeek.get(week) ?? []), transaction]);
  }

  const points = Array.from({ length: weekCount }, (_, index) => {
    const week = index + 1;
    const summary = summarizeTransactions(byWeek.get(week) ?? []);

    return {
      key: String(week),
      label: `Tuần ${week}`,
      ...summary
    };
  });

  return { points, transactions };
}

function summarizeTransactions(transactions: Transaction[]) {
  const income = transactions
    .filter((transaction) => transaction.categoryId.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const expense = transactions
    .filter((transaction) => transaction.categoryId.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return {
    income,
    expense,
    net: income - expense
  };
}

function shiftMonth(
  step: number,
  setYear: (updater: (value: number) => number) => void,
  setMonth: (updater: (value: number) => number) => void
) {
  setMonth((currentMonth) => {
    const nextDate = new Date(2026, currentMonth - 1 + step, 1);
    const nextMonth = nextDate.getMonth() + 1;
    const yearStep = nextDate.getFullYear() - 2026;

    if (yearStep !== 0) {
      setYear((currentYear) => currentYear + yearStep);
    }

    return nextMonth;
  });
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  pageHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  pageIcon: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  filterCard: {
    gap: 14
  },
  segmentRow: {
    flexDirection: "row",
    gap: 10
  },
  segmentButton: {
    flex: 1
  },
  periodRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  periodButton: {
    minWidth: 96
  },
  periodTextWrap: {
    alignItems: "center",
    flex: 1,
    gap: 2
  },
  periodTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800"
  },
  periodSubtitle: {
    color: colors.muted,
    fontSize: 13
  },
  error: {
    color: colors.danger,
    fontSize: 14
  },
  summaryGrid: {
    flexDirection: "row",
    gap: 16
  },
  chartCard: {
    gap: 14
  },
  chartHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  chartTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  chartSubtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 2
  },
  detailBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
    gap: 10,
    padding: 12
  },
  detailLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800"
  },
  detailRow: {
    flexDirection: "row",
    gap: 10
  },
  detailItem: {
    flex: 1,
    gap: 4
  },
  detailItemLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700"
  },
  detailValue: {
    fontSize: 15
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6
  },
  legendDot: {
    borderRadius: 999,
    height: 10,
    width: 10
  },
  legendText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  }
});
