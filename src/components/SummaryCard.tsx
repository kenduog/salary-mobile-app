import { Ionicons } from "@expo/vector-icons";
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
  const iconName =
    variant === "income"
      ? "trending-up-outline"
      : variant === "expense"
        ? "trending-down-outline"
        : "scale-outline";

  return (
    <AppCard style={[styles.card, cardToneStyles[variant]]}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <View style={[styles.icon, iconToneStyles[variant]]}>
          <Ionicons name={iconName} size={16} color={iconColor[variant]} />
        </View>
      </View>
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
    minHeight: 112
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between"
  },
  title: {
    color: colors.muted,
    flex: 1,
    flexShrink: 1,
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
  },
  icon: {
    alignItems: "center",
    borderRadius: 8,
    flexShrink: 0,
    height: 32,
    justifyContent: "center",
    width: 32
  }
});

const cardToneStyles = StyleSheet.create({
  income: {
    borderLeftColor: colors.income,
    borderLeftWidth: 3
  },
  expense: {
    borderLeftColor: colors.expense,
    borderLeftWidth: 3
  },
  neutral: {
    borderLeftColor: colors.primary,
    borderLeftWidth: 3
  }
});

const iconToneStyles = StyleSheet.create({
  income: {
    backgroundColor: colors.incomeSoft
  },
  expense: {
    backgroundColor: colors.expenseSoft
  },
  neutral: {
    backgroundColor: colors.primarySoft
  }
});

const iconColor = {
  income: colors.income,
  expense: colors.expense,
  neutral: colors.primary
} as const;
