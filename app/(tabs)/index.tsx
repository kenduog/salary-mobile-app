import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { FilterMonthYear } from "@/src/components/FilterMonthYear";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { SummaryCard } from "@/src/components/SummaryCard";
import { colors } from "@/src/constants/colors";
import { useDashboard } from "@/src/hooks/useDashboard";
import { getCurrentMonthYear } from "@/src/utils/date";

export default function DashboardScreen() {
  const [filter, setFilter] = useState(getCurrentMonthYear());
  const { data, loading, error } = useDashboard(filter.month, filter.year);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Tong quan tai chinh"
        subtitle="Theo doi thu chi va cong no theo tung thang"
      />

      <FilterMonthYear
        month={filter.month}
        year={filter.year}
        onChange={(month, year) => setFilter({ month, year })}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !data ? <LoadingView /> : null}

      <View style={styles.grid}>
        <SummaryCard title="Tong thu" value={data?.totalIncome ?? 0} variant="income" />
        <SummaryCard title="Tong chi" value={data?.totalExpense ?? 0} variant="expense" />
      </View>
      <View style={styles.grid}>
        <SummaryCard title="Can doi" value={data?.balance ?? 0} />
        <SummaryCard
          title="Nguoi khac no ban"
          value={data?.totalPeopleOweYou ?? 0}
          variant="income"
        />
      </View>
      <View style={styles.grid}>
        <SummaryCard
          title="Ban no nguoi khac"
          value={data?.totalYouOweOthers ?? 0}
          variant="expense"
        />
        <SummaryCard title="Chenh lech cong no" value={data?.debtNet ?? 0} />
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
  grid: {
    flexDirection: "row",
    gap: 16
  },
  error: {
    color: colors.danger,
    fontSize: 14
  }
});
