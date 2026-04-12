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
    Alert.alert("Xoa nguoi cong no", "Ban co chac muon xoa nguoi nay?", [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: () => {
          void removeItem(id)
            .then(() => showSuccess("Da xoa nguoi cong no"))
            .catch((deleteError) =>
              showError(
                deleteError instanceof Error ? deleteError.message : "Khong the xoa nguoi cong no"
              )
            );
        }
      }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle title="Nguoi cong no" subtitle="Quan ly danh sach nguoi gan voi cong no" />
      <AppButton title="Them nguoi" onPress={() => router.push("/debt-persons/create")} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && !items.length ? <LoadingView /> : null}

      <View style={styles.list}>
        {items.length ? (
          items.map((item) => (
            <AppCard key={item._id} style={styles.card}>
              <Text style={styles.title}>{item.name}</Text>
              <View style={styles.actions}>
                <AppButton
                  title="Sua"
                  variant="secondary"
                  onPress={() =>
                    router.push({ pathname: "/debt-persons/[id]", params: { id: item._id } })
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
            </AppCard>
          ))
        ) : (
          <EmptyState
            title="Chua co nguoi cong no"
            description="Them danh sach nguoi truoc khi tao ban ghi cong no."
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
