import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { SectionTitle } from "@/src/components/SectionTitle";
import { colors } from "@/src/constants/colors";

export default function SettingsScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Cấu hình dữ liệu"
        subtitle="Quản lý danh mục thu chi và danh sách người công nợ"
      />

      <AppCard style={styles.card}>
        <View style={styles.cardText}>
          <Text style={styles.title}>Danh mục thu chi</Text>
          <Text style={styles.description}>Thêm, sửa, xóa danh mục tùy chỉnh cho giao dịch.</Text>
        </View>
        <AppButton
          title="Mở danh mục"
          icon="folder-open-outline"
          onPress={() => router.push("/categories")}
        />
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.cardText}>
          <Text style={styles.title}>Người công nợ</Text>
          <Text style={styles.description}>Quản lý danh sách người bạn muốn gắn cho công nợ.</Text>
        </View>
        <AppButton
          title="Mở danh sách"
          icon="people-outline"
          onPress={() => router.push("/debt-persons")}
        />
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 32
  },
  card: {
    gap: 14
  },
  cardText: {
    gap: 6
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700"
  },
  description: {
    color: colors.muted,
    fontSize: 14
  }
});
