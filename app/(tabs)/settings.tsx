import Constants from "expo-constants";
import { router } from "expo-router";
import { StyleSheet, Text } from "react-native";

import { ListGroup, ListRow } from "@/src/components/ui/ListGroup";
import { Screen } from "@/src/components/ui/Screen";
import { SectionHeader } from "@/src/components/ui/SectionHeader";
import { API_BASE_URL } from "@/src/constants/api";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useCategoryStore } from "@/src/store/useCategoryStore";
import { useDebtPersonStore } from "@/src/store/useDebtPersonStore";
import { colors, spacing } from "@/src/theme";

export default function SettingsScreen() {
  const categories = useCategoryStore((state) => state.data);
  const persons = useDebtPersonStore((state) => state.data);
  const fetchCategories = useCategoryStore((state) => state.fetch);
  const fetchPersons = useDebtPersonStore((state) => state.fetch);

  useFocusFetch(() => Promise.all([fetchCategories(), fetchPersons()]), []);

  const incomeCount = categories.filter((item) => item.type === "income").length;
  const version = Constants.expoConfig?.version ?? "1.0.0";
  const host = API_BASE_URL.replace(/^https?:\/\//, "").split("/")[0];

  return (
    <Screen title="Cài đặt" subtitle="Quản lý dữ liệu dùng chung">
      <SectionHeader title="Dữ liệu" />
      <ListGroup>
        <ListRow
          icon="pricetags"
          title="Danh mục thu chi"
          subtitle={`${incomeCount} thu · ${categories.length - incomeCount} chi`}
          chevron
          onPress={() => router.push("/categories")}
        />
        <ListRow
          icon="people"
          iconColor="#7C3AED"
          iconBackground="#EDE9FE"
          title="Người công nợ"
          subtitle={`${persons.length} người`}
          chevron
          onPress={() => router.push("/debt-persons")}
        />
      </ListGroup>

      <SectionHeader title="Thao tác nhanh" />
      <ListGroup>
        <ListRow icon="add-circle" title="Thêm giao dịch" chevron onPress={() => router.push("/transactions/create")} />
        <ListRow
          icon="document-text"
          iconColor={colors.warning}
          iconBackground={colors.warningSoft}
          title="Thêm công nợ"
          chevron
          onPress={() => router.push("/debts/create")}
        />
      </ListGroup>

      <SectionHeader title="Thông tin" />
      <ListGroup>
        <ListRow
          icon="information-circle"
          iconColor={colors.muted}
          iconBackground={colors.surfaceMuted}
          title="Phiên bản"
          right={<Text style={styles.value}>{version}</Text>}
        />
        <ListRow
          icon="cloud"
          iconColor={colors.muted}
          iconBackground={colors.surfaceMuted}
          title="Máy chủ"
          right={
            <Text style={styles.value} numberOfLines={1}>
              {host}
            </Text>
          }
        />
      </ListGroup>
      <Text style={styles.footer}>Mẹo: nhấn giữ một giao dịch hoặc khoản nợ để sửa / xóa nhanh.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  value: {
    color: colors.muted,
    fontSize: 15
  },
  footer: {
    color: colors.placeholder,
    fontSize: 13,
    marginTop: spacing.sm,
    textAlign: "center"
  }
});
