import { router, useLocalSearchParams } from "expo-router";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { LoadingView } from "@/src/components/LoadingView";
import { MoneyText } from "@/src/components/MoneyText";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useTransactions } from "@/src/hooks/useTransactions";
import { getCurrentMonthYear, formatDateVN } from "@/src/utils/date";
import { categoryTypeLabel } from "@/src/utils/labels";
import { showError, showSuccess } from "@/src/utils/toast";

export default function TransactionViewScreen() {
  const current = getCurrentMonthYear();
  const params = useLocalSearchParams<{
    id: string | string[];
    month?: string | string[];
    year?: string | string[];
  }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const monthParam = Array.isArray(params.month) ? params.month[0] : params.month;
  const yearParam = Array.isArray(params.year) ? params.year[0] : params.year;
  const month = Number(monthParam) || current.month;
  const year = Number(yearParam) || current.year;
  const { data, loading, removeItem } = useTransactions(month, year);
  const transactionItems = Array.isArray(data) ? data : [];
  const item = transactionItems.find((entry) => entry._id === id);
  const variant = item?.categoryId.type === "income" ? "income" : "expense";

  const onDelete = () => {
    if (!id) {
      return;
    }

    Alert.alert("Xóa giao dịch", "Bạn có chắc muốn xóa giao dịch này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => {
              showSuccess("Đã xóa giao dịch");
              router.back();
            })
            .catch((error) =>
              showError(error instanceof Error ? error.message : "Không thể xóa giao dịch")
            );
        }
      }
    ]);
  };

  if (loading && !item) {
    return <LoadingView />;
  }

  if (!item) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>Không tìm thấy giao dịch cần sửa.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Chi tiết giao dịch" subtitle="Thông tin khoản thu chi đã ghi nhận" />

      <AppCard style={styles.detailCard}>
        <View style={styles.amountHeader}>
          <View style={[styles.typeIcon, variant === "income" ? styles.incomeIcon : styles.expenseIcon]}>
            <Ionicons
              name={variant === "income" ? "arrow-down-circle-outline" : "arrow-up-circle-outline"}
              size={24}
              color={variant === "income" ? colors.income : colors.expense}
            />
          </View>
          <View style={styles.amountTextWrap}>
            <Text style={styles.category}>{item.categoryId.name}</Text>
            <Text style={styles.typeText}>{categoryTypeLabel[item.categoryId.type]}</Text>
          </View>
        </View>
        <MoneyText value={item.amount} variant={variant} style={styles.amount} />
      </AppCard>

      <AppCard style={styles.infoCard}>
        <InfoLine label="Ngày" value={formatDateVN(item.date)} />
        <InfoLine label="Danh mục" value={item.categoryId.name} />
        <InfoLine label="Loại" value={categoryTypeLabel[item.categoryId.type]} />
        <InfoLine label="Ghi chú" value={item.note || "Không có ghi chú"} />
      </AppCard>

      <AppButton
        title="Sửa giao dịch"
        icon="create-outline"
        onPress={() =>
          router.push({
            pathname: "/transactions/[id]/edit",
            params: { id: item._id, month: String(month), year: String(year) }
          })
        }
      />
      <AppButton title="Xóa giao dịch" icon="trash-outline" variant="danger" onPress={onDelete} />
    </ScrollView>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoLine}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  emptyWrap: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  emptyText: {
    color: colors.muted
  },
  detailCard: {
    gap: 18
  },
  amountHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  typeIcon: {
    alignItems: "center",
    borderRadius: 8,
    height: 48,
    justifyContent: "center",
    width: 48
  },
  incomeIcon: {
    backgroundColor: colors.incomeSoft
  },
  expenseIcon: {
    backgroundColor: colors.expenseSoft
  },
  amountTextWrap: {
    flex: 1,
    gap: 4
  },
  category: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  typeText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  amount: {
    fontSize: 34
  },
  infoCard: {
    gap: 0
  },
  infoLine: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    gap: 6,
    paddingVertical: 12
  },
  infoLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  infoValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  }
});
