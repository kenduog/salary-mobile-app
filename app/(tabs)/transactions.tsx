import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TransactionRow } from "@/src/components/TransactionRow";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorBanner } from "@/src/components/ui/ErrorBanner";
import { IconButton } from "@/src/components/ui/IconButton";
import { LoadingView } from "@/src/components/ui/LoadingView";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { MonthSwitcher } from "@/src/components/ui/MonthSwitcher";
import { ScreenHeader } from "@/src/components/ui/Screen";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useRefreshing } from "@/src/hooks/useRefreshing";
import { useTransactionStore } from "@/src/store/useTransactionStore";
import { colors, radius, spacing } from "@/src/theme";
import { Transaction } from "@/src/types";
import { showActionSheet } from "@/src/utils/actionSheet";
import { formatDayHeader, getCurrentMonthYear, MonthYear } from "@/src/utils/date";
import { formatMoney } from "@/src/utils/money";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";
import { categoryName, groupByDay, summarize, transactionType } from "@/src/utils/transactions";

type TypeFilter = "all" | "income" | "expense";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");
}

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<MonthYear>(getCurrentMonthYear);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [query, setQuery] = useState("");

  const items = useTransactionStore((state) => state.items);
  const loading = useTransactionStore((state) => state.loading);
  const error = useTransactionStore((state) => state.error);
  const fetch = useTransactionStore((state) => state.fetch);
  const remove = useTransactionStore((state) => state.remove);

  const load = useFocusFetch(() => fetch(period), [period.month, period.year]);
  const { refreshing, onRefresh } = useRefreshing(load);

  const filtered = useMemo(() => {
    const keyword = normalize(query.trim());
    return items.filter((item) => {
      if (typeFilter !== "all" && transactionType(item) !== typeFilter) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return normalize(`${categoryName(item)} ${item.note ?? ""} ${item.amount}`).includes(keyword);
    });
  }, [items, query, typeFilter]);

  const sections = useMemo(() => groupByDay(filtered), [filtered]);
  const totals = summarize(filtered);

  const openActions = (item: Transaction) => {
    showActionSheet(categoryName(item), [
      { label: "Xem chi tiết", onPress: () => router.push({ pathname: "/transactions/[id]", params: { id: item._id } }) },
      { label: "Sửa", onPress: () => router.push({ pathname: "/transactions/[id]/edit", params: { id: item._id } }) },
      {
        label: "Xóa",
        destructive: true,
        onPress: () =>
          confirmDestructive({
            title: "Xóa giao dịch?",
            message: `${categoryName(item)} · ${formatMoney(item.amount)} đ`,
            onConfirm: () => {
              remove(item._id)
                .then(() => showSuccess("Đã xóa giao dịch"))
                .catch((removeError) => showError(errorMessage(removeError, "Không thể xóa giao dịch")));
            }
          })
      }
    ]);
  };

  const header = (
    <View style={styles.header}>
      <ScreenHeader
        title="Thu chi"
        right={
          <IconButton
            icon="add"
            accessibilityLabel="Thêm giao dịch"
            color={colors.white}
            background={colors.primary}
            onPress={() => router.push("/transactions/create")}
          />
        }
      />
      <MonthSwitcher value={period} onChange={setPeriod} />

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.placeholder} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Tìm theo danh mục, ghi chú, số tiền"
          placeholderTextColor={colors.placeholder}
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={styles.searchInput}
        />
      </View>

      <SegmentedControl
        value={typeFilter}
        onChange={setTypeFilter}
        options={[
          { value: "all", label: "Tất cả" },
          { value: "income", label: "Thu", activeColor: colors.income },
          { value: "expense", label: "Chi", activeColor: colors.expense }
        ]}
      />

      <Card style={styles.summary}>
        <SummaryCell label="Thu" value={totals.income} tone="income" />
        <View style={styles.summaryDivider} />
        <SummaryCell label="Chi" value={totals.expense} tone="expense" />
        <View style={styles.summaryDivider} />
        <SummaryCell label="Cân đối" value={totals.net} tone="auto" signed />
      </Card>

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}
      {filtered.length ? <Text style={styles.hint}>Nhấn giữ một giao dịch để sửa hoặc xóa nhanh</Text> : null}
    </View>
  );

  return (
    <SectionList
      style={styles.list}
      sections={sections}
      keyExtractor={(item) => item._id}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ paddingTop: insets.top + spacing.sm, paddingBottom: spacing.xxl * 2 }}
      ListHeaderComponent={header}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{formatDayHeader(section.date)}</Text>
          <Text style={styles.sectionTotals}>
            {section.income ? <Text style={{ color: colors.income }}>+{formatMoney(section.income)}</Text> : null}
            {section.income && section.expense ? "  " : null}
            {section.expense ? <Text style={{ color: colors.expense }}>-{formatMoney(section.expense)}</Text> : null}
          </Text>
        </View>
      )}
      renderItem={({ item, index, section }) => (
        <View
          style={[
            styles.rowWrap,
            index === 0 && styles.rowFirst,
            index === section.data.length - 1 && styles.rowLast
          ]}
        >
          {index > 0 ? <View style={styles.separator} /> : null}
          <TransactionRow
            item={item}
            onPress={() => router.push({ pathname: "/transactions/[id]", params: { id: item._id } })}
            onLongPress={() => openActions(item)}
          />
        </View>
      )}
      ListEmptyComponent={
        loading ? (
          <LoadingView />
        ) : (
          <Card style={styles.emptyCard}>
            <EmptyState
              icon="receipt-outline"
              title={query || typeFilter !== "all" ? "Không tìm thấy giao dịch" : "Chưa có giao dịch"}
              description={
                query || typeFilter !== "all"
                  ? "Thử đổi bộ lọc hoặc từ khóa tìm kiếm."
                  : "Tháng này chưa có khoản thu chi nào."
              }
              actionTitle={query || typeFilter !== "all" ? undefined : "Thêm giao dịch"}
              onAction={() => router.push("/transactions/create")}
            />
          </Card>
        )
      }
    />
  );
}

function SummaryCell({
  label,
  value,
  tone,
  signed
}: {
  label: string;
  value: number;
  tone: "income" | "expense" | "auto";
  signed?: boolean;
}) {
  return (
    <View style={styles.summaryCell}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <MoneyText value={value} tone={tone} signed={signed} style={styles.summaryValue} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: colors.background,
    flex: 1
  },
  header: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg
  },
  search: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 44,
    paddingHorizontal: spacing.md
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    paddingVertical: 10
  },
  summary: {
    flexDirection: "row",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md
  },
  summaryCell: {
    alignItems: "center",
    flex: 1,
    gap: 2
  },
  summaryDivider: {
    backgroundColor: colors.border,
    width: StyleSheet.hairlineWidth
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700"
  },
  summaryValue: {
    fontSize: 15
  },
  hint: {
    color: colors.placeholder,
    fontSize: 12,
    textAlign: "center"
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg + spacing.xs,
    paddingTop: spacing.lg
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "700"
  },
  sectionTotals: {
    fontSize: 13,
    fontWeight: "700"
  },
  rowWrap: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    overflow: "hidden"
  },
  rowFirst: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg
  },
  rowLast: {
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg
  },
  separator: {
    backgroundColor: colors.border,
    height: StyleSheet.hairlineWidth,
    marginLeft: 68
  },
  emptyCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg
  }
});
