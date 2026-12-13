import { router } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text } from "react-native";

import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorBanner } from "@/src/components/ui/ErrorBanner";
import { ListGroup, ListRow } from "@/src/components/ui/ListGroup";
import { LoadingView } from "@/src/components/ui/LoadingView";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useRefreshing } from "@/src/hooks/useRefreshing";
import { useDebtPersonStore } from "@/src/store/useDebtPersonStore";
import { useDebtStore } from "@/src/store/useDebtStore";
import { colors, spacing } from "@/src/theme";
import { DebtPerson } from "@/src/types";
import { showActionSheet } from "@/src/utils/actionSheet";
import { debtPersonId, isDebtSettled } from "@/src/utils/debts";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function DebtPersonsScreen() {
  const data = useDebtPersonStore((state) => state.data);
  const loaded = useDebtPersonStore((state) => state.loaded);
  const loading = useDebtPersonStore((state) => state.loading);
  const error = useDebtPersonStore((state) => state.error);
  const fetch = useDebtPersonStore((state) => state.fetch);
  const remove = useDebtPersonStore((state) => state.remove);
  const debts = useDebtStore((state) => state.data);
  const fetchDebts = useDebtStore((state) => state.fetch);

  const load = useFocusFetch(() => Promise.all([fetch(), fetchDebts()]), []);
  const { refreshing, onRefresh } = useRefreshing(load);

  const items = [...data].sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const openCount = (person: DebtPerson) =>
    debts.filter((debt) => debtPersonId(debt) === person._id && !isDebtSettled(debt)).length;

  const openEdit = (item: DebtPerson) => router.push({ pathname: "/debt-persons/[id]", params: { id: item._id } });
  const confirmDelete = (item: DebtPerson) =>
    confirmDestructive({
      title: `Xóa "${item.name}"?`,
      message: "Không thể xóa người đang có công nợ.",
      onConfirm: () => {
        remove(item._id)
          .then(() => showSuccess("Đã xóa"))
          .catch((removeError) => showError(errorMessage(removeError, "Không thể xóa người")));
      }
    });

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      {loading && !loaded ? (
        <LoadingView />
      ) : items.length ? (
        <>
          <ListGroup>
            {items.map((item) => {
              const count = openCount(item);
              return (
                <ListRow
                  key={item._id}
                  icon="person"
                  iconColor="#7C3AED"
                  iconBackground="#EDE9FE"
                  title={item.name}
                  subtitle={count ? `${count} khoản đang nợ` : "Không có khoản nợ mở"}
                  chevron
                  onPress={() => openEdit(item)}
                  onLongPress={() =>
                    showActionSheet(item.name, [
                      { label: "Sửa", onPress: () => openEdit(item) },
                      { label: "Xóa", destructive: true, onPress: () => confirmDelete(item) }
                    ])
                  }
                />
              );
            })}
          </ListGroup>
          <Text style={styles.hint}>Nhấn giữ để xóa nhanh</Text>
        </>
      ) : (
        <Card>
          <EmptyState icon="people-outline" title="Chưa có ai" description="Thêm người để gắn vào các khoản công nợ." />
        </Card>
      )}

      <Button title="Thêm người" icon="person-add" variant="tinted" onPress={() => router.push("/debt-persons/create")} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    backgroundColor: colors.background,
    flex: 1
  },
  content: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2
  },
  hint: {
    color: colors.placeholder,
    fontSize: 12,
    textAlign: "center"
  }
});
