import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { AppButton } from "@/src/components/AppButton";
import { AppCard } from "@/src/components/AppCard";
import { SectionTitle } from "@/src/components/SectionTitle";
import { API_BASE_URL } from "@/src/constants/api";
import { colors } from "@/src/constants/colors";

export default function SettingsScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SectionTitle
        title="Cau hinh du lieu"
        subtitle="Quan ly danh muc thu chi va danh sach nguoi cong no"
      />

      <AppCard style={styles.card}>
        <View style={styles.cardText}>
          <Text style={styles.title}>Loai thu chi</Text>
          <Text style={styles.description}>Them, sua, xoa danh muc income va expense.</Text>
        </View>
        <AppButton title="Mo danh muc" onPress={() => router.push("/categories")} />
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.cardText}>
          <Text style={styles.title}>Nguoi cong no</Text>
          <Text style={styles.description}>Quan ly danh sach nguoi ban muon gan cho cong no.</Text>
        </View>
        <AppButton title="Mo danh sach" onPress={() => router.push("/debt-persons")} />
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={styles.title}>Ket noi backend</Text>
        <Text style={styles.description}>{API_BASE_URL}</Text>
        <Text style={styles.note}>Ung dung dang su dung backend Appwrite da deploy.</Text>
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
  },
  note: {
    color: colors.warning,
    fontSize: 13
  }
});
