import { StyleSheet, Text, TextProps } from "react-native";

import { colors } from "../constants/colors";
import { formatMoney } from "../utils/money";

interface MoneyTextProps extends TextProps {
  value: number;
  variant?: "income" | "expense" | "neutral";
}

export function MoneyText({ value, variant = "neutral", style, ...props }: MoneyTextProps) {
  return (
    <Text
      adjustsFontSizeToFit
      minimumFontScale={0.7}
      numberOfLines={1}
      style={[styles.base, toneStyles[variant], style]}
      {...props}
    >
      {formatMoney(value)} đ
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontSize: 24,
    fontWeight: "800"
  }
});

const toneStyles = StyleSheet.create({
  income: {
    color: colors.income
  },
  expense: {
    color: colors.expense
  },
  neutral: {
    color: colors.text
  }
});
