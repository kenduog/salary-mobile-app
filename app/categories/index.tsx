import { router } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorBanner } from "@/src/components/ui/ErrorBanner";
import { ListGroup, ListRow } from "@/src/components/ui/ListGroup";
import { LoadingView } from "@/src/components/ui/LoadingView";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { Button } from "@/src/components/ui/Button";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useRefreshing } from "@/src/hooks/useRefreshing";
import { useCategoryStore } from "@/src/store/useCategoryStore";
import { colors, spacing } from "@/src/theme";
import { Category, CategoryType } from "@/src/types";
import { showActionSheet } from "@/src/utils/actionSheet";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function CategoriesScreen() {
  const [type, setType] = useState<CategoryType>("expense");
  const data = useCategoryStore((state) => state.data);
  const loaded = useCategoryStore((state) => state.loaded);
  const loading = useCategoryStore((state) => state.loading);
  const error = useCategoryStore((state) => state.error);
  const fetch = useCategoryStore((state) => state.fetch);
  const remove = useCategoryStore((state) => state.remove);

  const load = useFocusFetch(() => fetch(), []);
  const { refreshing, onRefresh } = useRefreshing(load);

  const items = data.filter((item) => item.type === type).sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const income = type === "income";

  const openEdit = (item: Category) => router.push({ pathname: "/categories/[id]", params: { id: item._id } });

  const confirmDelete = (item: Category) =>
    confirmDestructive({
      title: `Xóa "${item.name}"?`,
      message: "Không thể xóa danh mục đang được dùng cho giao dịch.",
      onConfirm: () => {
        remove(item._id)
          .then(() => showSuccess("Đã xóa danh mục"))
          .catch((removeError) => showError(errorMessage(removeError, "Không thể xóa danh mục")));
      }
    });

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <SegmentedControl
        value={type}
        onChange={setType}
        options={[
          { value: "expense", label: "Danh mục chi", activeColor: colors.expense },
          { value: "income", label: "Danh mục thu", activeColor: colors.income }
        ]}
      />
      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      {loading && !loaded ? (
        <LoadingView />
      ) : items.length ? (
        <>
          <ListGroup>
            {items.map((item) => (
              <ListRow
                key={item._id}
                icon={income ? "trending-up" : "trending-down"}
                iconColor={income ? colors.income : colors.expense}
                iconBackground={income ? colors.incomeSoft : colors.expenseSoft}
                title={item.name}
                chevron
                onPress={() => openEdit(item)}
                onLongPress={() =>
                  showActionSheet(item.name, [
                    { label: "Sửa", onPress: () => openEdit(item) },
                    { label: "Xóa", destructive: true, onPress: () => confirmDelete(item) }
                  ])
                }
              />
            ))}
          </ListGroup>
          <Text style={styles.hint}>Nhấn giữ để xóa nhanh</Text>
        </>
      ) : (
        <Card>
          <EmptyState icon="pricetags-outline" title="Chưa có danh mục" description="Tạo danh mục để phân loại giao dịch." />
        </Card>
      )}

      <View style={styles.footer}>
        <Button
          title={`Thêm danh mục ${income ? "thu" : "chi"}`}
          icon="add"
          variant="tinted"
          onPress={() => router.push({ pathname: "/categories/create", params: { type } })}
        />
      </View>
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
  },
  footer: {
    marginTop: spacing.sm
  }
});
