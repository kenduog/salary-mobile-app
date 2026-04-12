import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { AppCard } from "./AppCard";
import { MoneyText } from "./MoneyText";

interface SummaryCardProps {
  title: string;
  value: number;
  variant?: "income" | "expense" | "neutral";
}

export function SummaryCard({ title, value, variant = "neutral" }: SummaryCardProps) {
  return (
    <AppCard style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.valueWrap}>
        <MoneyText value={value} variant={variant} style={styles.value} />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 10,
    minHeight: 120
  },
  title: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase"
  },
  valueWrap: {
    flex: 1,
    justifyContent: "flex-end"
  },
  value: {
    fontSize: 22
  }
});
