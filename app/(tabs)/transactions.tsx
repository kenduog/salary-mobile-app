import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { DatePickerField } from "@/src/components/DatePickerField";
import { EmptyState } from "@/src/components/EmptyState";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { SummaryCard } from "@/src/components/SummaryCard";
import { TransactionItem } from "@/src/components/TransactionItem";
import { colors } from "@/src/constants/colors";
import { useTransactions } from "@/src/hooks/useTransactions";
import { formatDateVN, getCurrentMonthYear, getTodayISODate, toISODate } from "@/src/utils/date";

type DateFilterMode = "today" | "day" | "month";

export default function TransactionsScreen() {
  const today = getTodayISODate();
  const [dateFilterMode, setDateFilterMode] = useState<DateFilterMode>("today");
  const [selectedDate, setSelectedDate] = useState(today);
  const [monthFilter, setMonthFilter] = useState(getCurrentMonthYear());

  const activePeriod = useMemo(() => {
    if (dateFilterMode === "month") {
      return monthFilter;
    }

    return getMonthYearFromISO(dateFilterMode === "today" ? today : selectedDate);
  }, [dateFilterMode, monthFilter, selectedDate, today]);

  const { data, loading, error } = useTransactions(activePeriod.month, activePeriod.year);
  const transactionItems = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const items = useMemo(() => {
    const filterDate = dateFilterMode === "today" ? today : selectedDate;
    const visibleItems =
      dateFilterMode === "month"
        ? transactionItems
        : transactionItems.filter((item) => toISODate(item.date) === filterDate);

    return [...visibleItems].sort(compareTransactionsNewestFirst);
  }, [dateFilterMode, selectedDate, today, transactionItems]);

  const summary = useMemo(
    () =>
      items.reduce(
        (acc, item) => {
          if (item.categoryId.type === "income") {
            acc.income += item.amount;
          } else {
            acc.expense += item.amount;
          }

          return acc;
        },
        { income: 0, expense: 0 }
      ),
    [items]
  );

  const listSubtitle =
    dateFilterMode === "month"
      ? `Tháng ${activePeriod.month} năm ${activePeriod.year}`
      : formatDateVN(dateFilterMode === "today" ? today : selectedDate);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Thu chi" subtitle="Quản lý giao dịch theo tháng và danh mục" />

      <AppCard style={styles.filterCard}>
        <View style={styles.segmentRow}>
          <AppButton
            title="Hôm nay"
            variant={dateFilterMode === "today" ? "primary" : "secondary"}
            onPress={() => setDateFilterMode("today")}
            style={styles.segmentButton}
          />
          <AppButton
            title="Chọn ngày"
            variant={dateFilterMode === "day" ? "primary" : "secondary"}
            onPress={() => setDateFilterMode("day")}
            style={styles.segmentButton}
          />
          <AppButton
            title="Cả tháng"
            variant={dateFilterMode === "month" ? "primary" : "secondary"}
            onPress={() => setDateFilterMode("month")}
            style={styles.segmentButton}
          />
        </View>

        {dateFilterMode === "day" ? (
          <DatePickerField label="Ngày cần xem" value={selectedDate} onChange={setSelectedDate} />
        ) : null}

        {dateFilterMode === "month" ? (
          <View style={styles.monthRow}>
            <AppButton
              title="Trước"
              icon="chevron-back"
              variant="secondary"
              onPress={() => setMonthFilter((current) => shiftMonth(current, -1))}
              style={styles.monthButton}
            />
            <View style={styles.monthTextWrap}>
              <Text style={styles.monthTitle}>Tháng {monthFilter.month}</Text>
              <Text style={styles.monthYear}>{monthFilter.year}</Text>
            </View>
            <AppButton
              title="Sau"
              icon="chevron-forward"
              variant="secondary"
              onPress={() => setMonthFilter((current) => shiftMonth(current, 1))}
              style={styles.monthButton}
            />
          </View>
        ) : (
          <Text style={styles.filterHint}>{listSubtitle}</Text>
        )}
      </AppCard>

      <AppButton
        title="Thêm giao dịch"
        icon="add"
        onPress={() => router.push("/transactions/create")}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.grid}>
        <SummaryCard title="Tổng thu" value={summary.income} variant="income" />
        <SummaryCard title="Tổng chi" value={summary.expense} variant="expense" />
      </View>
      <SummaryCard title="Cân đối" value={summary.income - summary.expense} />

      {loading && !items.length ? <LoadingView /> : null}

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.listTitle}>Danh sách giao dịch</Text>
          <Text style={styles.listSubtitle}>{listSubtitle} · Mới nhất trước</Text>
        </View>
        <Text style={styles.itemCount}>{items.length}</Text>
      </View>

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <TransactionItem
              key={item._id}
              item={item}
              onDetail={() =>
                router.push({
                  pathname: "/transactions/[id]",
                  params: {
                    id: item._id,
                    month: String(activePeriod.month),
                    year: String(activePeriod.year)
                  }
                })
              }
            />
          ))
        ) : (
          <EmptyState
            title="Chưa có giao dịch"
            description="Không có giao dịch trong khoảng thời gian đang chọn."
          />
        )}
      </View>
    </ScrollView>
  );
}

function getMonthYearFromISO(value: string) {
  const isoDate = toISODate(value) || getTodayISODate();
  const month = Number(isoDate.slice(5, 7));
  const year = Number(isoDate.slice(0, 4));

  return { month, year };
}

function shiftMonth(current: { month: number; year: number }, step: number) {
  const nextDate = new Date(current.year, current.month - 1 + step, 1);
  return {
    month: nextDate.getMonth() + 1,
    year: nextDate.getFullYear()
  };
}

function compareTransactionsNewestFirst(
  a: { date: string; createdAt?: string },
  b: { date: string; createdAt?: string }
) {
  const dateDiff = getDateOnlyTime(b.date) - getDateOnlyTime(a.date);

  if (dateDiff !== 0) {
    return dateDiff;
  }

  return getRawTime(b.createdAt) - getRawTime(a.createdAt);
}

function getDateOnlyTime(value?: string) {
  const isoDate = toISODate(value || "");
  const date = new Date(`${isoDate}T00:00:00`);
  const time = date.getTime();
  return Number.isNaN(time) ? 0 : time;
}

function getRawTime(value?: string) {
  const time = new Date(value || "").getTime();
  return Number.isNaN(time) ? 0 : time;
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  error: {
    color: colors.danger
  },
  grid: {
    flexDirection: "row",
    gap: 16
  },
  filterCard: {
    gap: 14
  },
  segmentRow: {
    flexDirection: "row",
    gap: 8
  },
  segmentButton: {
    flex: 1
  },
  filterHint: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  monthRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  monthButton: {
    minWidth: 96
  },
  monthTextWrap: {
    alignItems: "center",
    flex: 1,
    gap: 2
  },
  monthTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800"
  },
  monthYear: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  listHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  listTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800"
  },
  listSubtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 3
  },
  itemCount: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "800"
  },
  list: {
    gap: 12
  }
});
