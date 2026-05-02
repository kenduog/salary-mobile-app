import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useState } from "react";

import { AppButton } from "@/src/components/AppButton";
import { EmptyState } from "@/src/components/EmptyState";
import { FilterMonthYear } from "@/src/components/FilterMonthYear";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { SummaryCard } from "@/src/components/SummaryCard";
import { TransactionItem } from "@/src/components/TransactionItem";
import { colors } from "@/src/constants/colors";
import { useTransactions } from "@/src/hooks/useTransactions";
import { getCurrentMonthYear } from "@/src/utils/date";
import { showError, showSuccess } from "@/src/utils/toast";

export default function TransactionsScreen() {
  const [filter, setFilter] = useState(getCurrentMonthYear());
  const { data, loading, error, removeItem } = useTransactions(filter.month, filter.year);
  const transactionItems = Array.isArray(data) ? data : [];

  const items = [...transactionItems].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const summary = items.reduce(
    (acc, item) => {
      if (item.categoryId.type === "income") {
        acc.income += item.amount;
      } else {
        acc.expense += item.amount;
      }

      return acc;
    },
    { income: 0, expense: 0 }
  );

  const handleDelete = (id: string) => {
    Alert.alert("Xóa giao dịch", "Bạn có chắc muốn xóa giao dịch này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => showSuccess("Đã xóa giao dịch"))
            .catch((deleteError) =>
              showError(deleteError instanceof Error ? deleteError.message : "Không thể xóa giao dịch")
            );
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Thu chi" subtitle="Quản lý giao dịch theo tháng và danh mục" />
      <FilterMonthYear
        month={filter.month}
        year={filter.year}
        onChange={(month, year) => setFilter({ month, year })}
      />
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

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <TransactionItem
              key={item._id}
              item={item}
              onEdit={() => router.push({ pathname: "/transactions/[id]", params: { id: item._id } })}
              onDelete={() => handleDelete(item._id)}
            />
          ))
        ) : (
          <EmptyState
            title="Chưa có giao dịch"
            description="Thêm giao dịch đầu tiên để bắt đầu theo dõi dòng tiền."
          />
        )}
      </View>
    </ScrollView>
  );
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
  list: {
    gap: 12
  }
});
