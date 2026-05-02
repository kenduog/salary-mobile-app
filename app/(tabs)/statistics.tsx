import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { MoneyText } from "@/src/components/MoneyText";
import { SectionTitle } from "@/src/components/SectionTitle";
import { fetchTransactions } from "@/src/api/transactions";
import { colors } from "@/src/constants/colors";
import { Transaction } from "@/src/types";
import { getCurrentMonthYear, getDaysInMonth, toISODate } from "@/src/utils/date";
import { formatMoney } from "@/src/utils/money";

type FilterMode = "year" | "month";

interface StatPoint {
  key: string;
  label: string;
  income: number;
  expense: number;
  net: number;
}

interface Series {
  key: string;
  label: string;
  color: string;
  values: number[];
}

const months = Array.from({ length: 12 }, (_, index) => index + 1);

export default function StatisticsScreen() {
  const current = getCurrentMonthYear();
  const isFocused = useIsFocused();
  const [mode, setMode] = useState<FilterMode>("year");
  const [year, setYear] = useState(current.year);
  const [month, setMonth] = useState(current.month);
  const [points, setPoints] = useState<StatPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const nextPoints =
          mode === "year"
            ? await buildYearPoints(year)
            : await buildMonthPoints(year, month);

        if (!cancelled) {
          setPoints(nextPoints);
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
    const activePoints = points.filter((point) => point.income > 0 || point.expense > 0);
    const averageNet = activePoints.length
      ? activePoints.reduce((sum, point) => sum + point.net, 0) / activePoints.length
      : 0;

    return { income, expense, averageNet };
  }, [points]);

  const title = mode === "year" ? `Năm ${year}` : `T${month} năm ${year}`;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.pageHeader}>
        <View style={styles.pageIcon}>
          <Ionicons name="analytics-outline" size={22} color={colors.primary} />
        </View>
        <SectionTitle title="Thống kê" subtitle="Biểu đồ đường thu chi và chênh lệch trung bình" />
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
              {mode === "year" ? "Hiển thị 12 tháng" : `${getDaysInMonth(year, month)} ngày`}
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
        <SmallMetric title="Tổng thu" value={totals.income} tone="income" />
        <SmallMetric title="Tổng chi" value={totals.expense} tone="expense" />
        <SmallMetric title="TB thu - chi" value={totals.averageNet} tone="neutral" />
      </View>

      <AppCard style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartTitle}>Biểu đồ đường</Text>
            <Text style={styles.chartSubtitle}>
              {mode === "year" ? "Theo từng tháng trong năm" : "Theo từng ngày trong tháng"}
            </Text>
          </View>
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
        </View>
        <LineChart points={points} />
        <View style={styles.legendRow}>
          <LegendDot color={colors.income} label="Thu" />
          <LegendDot color={colors.expense} label="Chi" />
          <LegendDot color={colors.primary} label="Thu - chi" />
        </View>
      </AppCard>
    </ScrollView>
  );
}

async function buildYearPoints(year: number) {
  const results = await Promise.all(months.map((month) => fetchTransactions(year, month)));

  return results.map((transactions, index) => {
    const month = index + 1;
    const summary = summarizeTransactions(transactions);

    return {
      key: String(month),
      label: `T${month}`,
      ...summary
    };
  });
}

async function buildMonthPoints(year: number, month: number) {
  const transactions = await fetchTransactions(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const byDay = new Map<number, Transaction[]>();

  for (const transaction of transactions) {
    const isoDate = toISODate(transaction.date);
    const day = isoDate ? Number(isoDate.slice(8, 10)) : 0;

    if (!day) {
      continue;
    }

    byDay.set(day, [...(byDay.get(day) ?? []), transaction]);
  }

  return Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const summary = summarizeTransactions(byDay.get(day) ?? []);

    return {
      key: String(day),
      label: String(day),
      ...summary
    };
  });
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

function SmallMetric({
  title,
  value,
  tone
}: {
  title: string;
  value: number;
  tone: "income" | "expense" | "neutral";
}) {
  return (
    <AppCard style={styles.metricCard}>
      <Text style={styles.metricTitle}>{title}</Text>
      <MoneyText value={value} variant={tone} style={styles.metricValue} />
    </AppCard>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function LineChart({ points }: { points: StatPoint[] }) {
  const { width } = useWindowDimensions();
  const chartHeight = 220;
  const contentWidth = Math.max(width - 64, points.length * 36, 280);
  const plotWidth = contentWidth - 48;
  const plotHeight = chartHeight - 44;
  const series: Series[] = [
    {
      key: "income",
      label: "Thu",
      color: colors.income,
      values: points.map((point) => point.income)
    },
    {
      key: "expense",
      label: "Chi",
      color: colors.expense,
      values: points.map((point) => point.expense)
    },
    {
      key: "net",
      label: "Thu - chi",
      color: colors.primary,
      values: points.map((point) => point.net)
    }
  ];

  const allValues = series.flatMap((item) => item.values);
  const minValue = Math.min(0, ...allValues);
  const maxValue = Math.max(1, ...allValues);
  const range = maxValue - minValue || 1;
  const zeroY = 18 + ((maxValue - 0) / range) * plotHeight;

  const getX = (index: number) => 24 + (points.length <= 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth);
  const getY = (value: number) => 18 + ((maxValue - value) / range) * plotHeight;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={[styles.chartCanvas, { height: chartHeight, width: contentWidth }]}>
        <View style={[styles.gridLine, { top: 18 }]} />
        <View style={[styles.gridLine, { top: 18 + plotHeight / 2 }]} />
        <View style={[styles.gridLine, { top: 18 + plotHeight }]} />
        {minValue < 0 ? <View style={[styles.zeroLine, { top: zeroY }]} /> : null}

        {series.map((item) => (
          <View key={item.key} style={StyleSheet.absoluteFill}>
            {item.values.map((value, index) => {
              if (index === 0) {
                return null;
              }

              const x1 = getX(index - 1);
              const y1 = getY(item.values[index - 1]);
              const x2 = getX(index);
              const y2 = getY(value);
              const dx = x2 - x1;
              const dy = y2 - y1;
              const length = Math.sqrt(dx * dx + dy * dy);
              const angle = Math.atan2(dy, dx);

              return (
                <View
                  key={`${item.key}-line-${index}`}
                  style={[
                    styles.lineSegment,
                    {
                      backgroundColor: item.color,
                      left: x1 + dx / 2 - length / 2,
                      top: y1 + dy / 2 - 1,
                      transform: [{ rotateZ: `${angle}rad` }],
                      width: length
                    }
                  ]}
                />
              );
            })}
            {item.values.map((value, index) => (
              <View
                key={`${item.key}-dot-${index}`}
                style={[
                  styles.dot,
                  {
                    backgroundColor: item.color,
                    left: getX(index) - 4,
                    top: getY(value) - 4
                  }
                ]}
              />
            ))}
          </View>
        ))}

        {points.map((point, index) => (
          <Text key={point.key} style={[styles.axisLabel, { left: getX(index) - 16 }]}>
            {point.label}
          </Text>
        ))}

        <Text style={[styles.valueLabel, { top: 2 }]}>{formatCompactMoney(maxValue)}</Text>
        <Text style={[styles.valueLabel, { top: chartHeight - 42 }]}>
          {formatCompactMoney(minValue)}
        </Text>
      </View>
    </ScrollView>
  );
}

function formatCompactMoney(value: number) {
  const absolute = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absolute >= 1_000_000) {
    return `${sign}${formatMoney(absolute / 1_000_000)}tr`;
  }

  if (absolute >= 1_000) {
    return `${sign}${formatMoney(absolute / 1_000)}k`;
  }

  return `${formatMoney(value)}`;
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
    gap: 10
  },
  metricCard: {
    flex: 1,
    gap: 10,
    minHeight: 94,
    padding: 12
  },
  metricTitle: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  metricValue: {
    fontSize: 17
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
  chartCanvas: {
    overflow: "hidden"
  },
  gridLine: {
    backgroundColor: colors.border,
    height: 1,
    left: 24,
    position: "absolute",
    right: 24
  },
  zeroLine: {
    backgroundColor: colors.borderStrong,
    height: 2,
    left: 24,
    position: "absolute",
    right: 24
  },
  lineSegment: {
    borderRadius: 999,
    height: 2,
    position: "absolute"
  },
  dot: {
    borderColor: colors.surface,
    borderRadius: 999,
    borderWidth: 2,
    height: 8,
    position: "absolute",
    width: 8
  },
  axisLabel: {
    bottom: 0,
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    position: "absolute",
    textAlign: "center",
    width: 32
  },
  valueLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
    left: 0,
    position: "absolute"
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
