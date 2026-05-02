import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { EmptyState } from "@/src/components/EmptyState";
import { LoadingView } from "@/src/components/LoadingView";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";
import { useDebtPersons } from "@/src/hooks/useDebtPersons";
import { showError, showSuccess } from "@/src/utils/toast";

export default function DebtPersonsIndexScreen() {
  const { data, loading, error, removeItem } = useDebtPersons();
  const personItems = Array.isArray(data) ? data : [];
  const items = [...personItems].sort((a, b) => a.name.localeCompare(b.name));

  const handleDelete = (id: string) => {
    Alert.alert("Xóa người công nợ", "Bạn có chắc muốn xóa người này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => showSuccess("Đã xóa người công nợ"))
            .catch((deleteError) =>
              showError(
                deleteError instanceof Error ? deleteError.message : "Không thể xóa người công nợ"
              )
            );
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Người công nợ" subtitle="Quản lý danh sách người gắn với công nợ" />
      <AppButton title="Thêm người" icon="add" onPress={() => router.push("/debt-persons/create")} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !items.length ? <LoadingView /> : null}

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <AppCard key={item._id} style={styles.card}>
              <Text style={styles.title}>{item.name}</Text>
              <View style={styles.actions}>
                <AppButton
                  title="Sửa"
                  icon="create-outline"
                  variant="secondary"
                  onPress={() =>
                    router.push({ pathname: "/debt-persons/[id]", params: { id: item._id } })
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
            title="Chưa có người công nợ"
            description="Thêm danh sách người trước khi tạo bản ghi công nợ."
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
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  actions: {
    flexDirection: "row",
    gap: 12
  },
  actionButton: {
    flex: 1
  }
});
