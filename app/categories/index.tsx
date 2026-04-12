import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { EmptyState } from "@/src/components/EmptyState";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useCategories } from "@/src/hooks/useCategories";
import { showError, showSuccess } from "@/src/utils/toast";

export default function CategoriesIndexScreen() {
  const { data, loading, error, removeItem } = useCategories();
  const categoryItems = Array.isArray(data) ? data : [];
  const items = [...categoryItems].sort((a, b) => a.name.localeCompare(b.name));

  const handleDelete = (id: string) => {
    Alert.alert("Xoa danh muc", "Ban co chac muon xoa danh muc nay?", [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => showSuccess("Da xoa danh muc"))
            .catch((deleteError) =>
              showError(deleteError instanceof Error ? deleteError.message : "Khong the xoa danh muc")
            );
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Loai thu chi" subtitle="Danh muc dung cho giao dich thu va chi" />
      <AppButton title="Them danh muc" onPress={() => router.push("/categories/create")} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !items.length ? <LoadingView /> : null}

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <AppCard key={item._id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardText}>
                  <Text style={styles.title}>{item.name}</Text>
                  <Text
                    style={[
                      styles.badge,
                      item.type === "income" ? styles.income : styles.expense
                    ]}
                  >
                    {item.type === "income" ? "Income" : "Expense"}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <AppButton
                    title="Sua"
                    variant="secondary"
                    onPress={() =>
                      router.push({ pathname: "/categories/[id]", params: { id: item._id } })
                    }
                    style={styles.actionButton}
                  />
                  <AppButton
                    title="Xoa"
                    variant="danger"
                    onPress={() => handleDelete(item._id)}
                    style={styles.actionButton}
                  />
                </View>
              </View>
            </AppCard>
          ))
        ) : (
          <EmptyState
            title="Chua co danh muc"
            description="Hay tao danh muc income va expense de su dung trong form giao dich."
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
  list: {
    gap: 12
  },
  card: {
    gap: 14
  },
  cardHeader: {
    gap: 12
  },
  cardText: {
    gap: 8
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  income: {
    backgroundColor: "#D7EEE8",
    color: colors.income
  },
  expense: {
    backgroundColor: "#FDECE7",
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
