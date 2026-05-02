import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { EmptyState } from "@/src/components/EmptyState";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
import { categoryTypeDescription, categoryTypeLabel } from "@/src/utils/labels";
import { showError, showSuccess } from "@/src/utils/toast";

export default function CategoriesIndexScreen() {
  const { data, loading, error, removeItem } = useCategories();
  const categoryItems = Array.isArray(data) ? data : [];
  const items = [...categoryItems].sort((a, b) => a.name.localeCompare(b.name));

  const handleDelete = (id: string) => {
    Alert.alert("Xóa danh mục", "Bạn có chắc muốn xóa danh mục này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => showSuccess("Đã xóa danh mục"))
            .catch((deleteError) =>
              showError(deleteError instanceof Error ? deleteError.message : "Không thể xóa danh mục")
            );
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <SectionTitle title="Danh mục" subtitle="Tự tạo danh mục thu và chi theo nhu cầu" />
        <AppButton
          title="Thêm"
          icon="add"
          onPress={() => router.push("/categories/create")}
          style={styles.addButton}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !items.length ? <LoadingView /> : null}

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <AppCard key={item._id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardText}>
                  <Text style={styles.title}>{item.name}</Text>
                  <Text style={styles.description}>{categoryTypeDescription[item.type]}</Text>
                </View>
                <Text
                  style={[
                    styles.badge,
                    item.type === "income" ? styles.income : styles.expense
                  ]}
                >
                  {categoryTypeLabel[item.type]}
                </Text>
              </View>
              <View style={styles.actions}>
                <AppButton
                  title="Sửa"
                  icon="create-outline"
                  variant="secondary"
                  onPress={() =>
                    router.push({ pathname: "/categories/[id]", params: { id: item._id } })
                  }
                  style={styles.actionButton}
                />
                <AppButton
                  title="Xóa"
                  icon="trash-outline"
                  variant="danger"
                  onPress={() => handleDelete(item._id)}
                  style={styles.actionButton}
                />
              </View>
            </AppCard>
          ))
        ) : (
          <EmptyState
            title="Chưa có danh mục"
            description="Tạo danh mục thu hoặc chi để dùng trong form giao dịch."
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
  headerRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between"
  },
  addButton: {
    minWidth: 104
  },
  error: {
    color: colors.danger
  },
  list: {
    gap: 12
  },
  card: {
    gap: 14,
    padding: 14
  },
  cardHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between"
  },
  cardText: {
    flex: 1,
    gap: 4
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  description: {
    color: colors.muted,
    fontSize: 13
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  income: {
    backgroundColor: colors.incomeSoft,
    color: colors.income
  },
  expense: {
    backgroundColor: colors.expenseSoft,
    color: colors.expense
  },
  actions: {
    flexDirection: "row",
    gap: 12
  },
  actionButton: {
    flex: 1
  }
});
