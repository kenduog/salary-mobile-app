import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useState } from "react";

import { AppButton } from "@/src/components/AppButton";
import { DebtItem } from "@/src/components/DebtItem";
import { EmptyState } from "@/src/components/EmptyState";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { SummaryCard } from "@/src/components/SummaryCard";
import { colors } from "@/src/constants/colors";
import { useDebts } from "@/src/hooks/useDebts";
import { DebtRole } from "@/src/types";
import { showError, showSuccess } from "@/src/utils/toast";

type RoleFilter = DebtRole | "all";

export default function DebtsScreen() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const { data, loading, error, removeItem } = useDebts();
  const debtItems = Array.isArray(data) ? data : [];

  const items = [...debtItems]
    .filter((item) => roleFilter === "all" || item.role === roleFilter)
    .sort((a, b) => new Date(b.debtDate).getTime() - new Date(a.debtDate).getTime());

  const debtorTotal = debtItems
    .filter((item) => item.role === "debtor")
    .reduce((total, item) => total + item.amount, 0);
  const creditorTotal = debtItems
    .filter((item) => item.role === "creditor")
    .reduce((total, item) => total + item.amount, 0);

  const handleDelete = (id: string) => {
    Alert.alert("Xoa cong no", "Ban co chac muon xoa cong no nay?", [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => showSuccess("Da xoa cong no"))
            .catch((deleteError) =>
              showError(deleteError instanceof Error ? deleteError.message : "Khong the xoa cong no")
            );
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Cong no" subtitle="Theo doi no phai thu va no phai tra" />
      <AppButton title="Them cong no" onPress={() => router.push("/debts/create")} />

      <View style={styles.grid}>
        <SummaryCard title="Nguoi khac no ban" value={debtorTotal} variant="income" />
        <SummaryCard title="Ban no nguoi khac" value={creditorTotal} variant="expense" />
      </View>
      <SummaryCard title="Chenh lech" value={debtorTotal - creditorTotal} />

      <View style={styles.filterRow}>
        <AppButton
          title="Tat ca"
          variant={roleFilter === "all" ? "primary" : "secondary"}
          onPress={() => setRoleFilter("all")}
          style={styles.filterButton}
        />
        <AppButton
          title="Debtor"
          variant={roleFilter === "debtor" ? "primary" : "secondary"}
          onPress={() => setRoleFilter("debtor")}
          style={styles.filterButton}
        />
        <AppButton
          title="Creditor"
          variant={roleFilter === "creditor" ? "primary" : "secondary"}
          onPress={() => setRoleFilter("creditor")}
          style={styles.filterButton}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !items.length ? <LoadingView /> : null}

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <DebtItem
              key={item._id}
              item={item}
              onEdit={() => router.push({ pathname: "/debts/[id]", params: { id: item._id } })}
              onDelete={() => handleDelete(item._id)}
            />
          ))
        ) : (
          <EmptyState
            title="Chua co cong no"
            description="Them cong no moi de theo doi ai dang no ban va ban dang no ai."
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
  grid: {
    flexDirection: "row",
    gap: 16
  },
  filterRow: {
    flexDirection: "row",
    gap: 12
  },
  filterButton: {
    flex: 1
  },
  error: {
    color: colors.danger
  },
  list: {
    gap: 12
  }
});
