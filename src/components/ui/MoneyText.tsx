import { StyleSheet, Text, TextProps } from "react-native";

import { colors } from "../../theme";
import { formatMoney, formatSignedMoney } from "../../utils/money";

export type MoneyTone = "income" | "expense" | "neutral" | "auto";

interface MoneyTextProps extends TextProps {
  value: number;
  tone?: MoneyTone;
  signed?: boolean;
  /** Tiền tố "+" / "-" theo loại giao dịch. */
  prefix?: "+" | "-";
}

export function MoneyText({ value, tone = "neutral", signed, prefix, style, ...props }: MoneyTextProps) {
  const resolvedTone = tone === "auto" ? (value > 0 ? "income" : value < 0 ? "expense" : "neutral") : tone;
  const text = signed ? formatSignedMoney(value) : `${prefix ?? ""}${formatMoney(value)}`;

  return (
    <Text
      adjustsFontSizeToFit
      minimumFontScale={0.6}
      numberOfLines={1}
      style={[styles.base, { color: toneColor[resolvedTone] }, style]}
      {...props}
    >
      {text} đ
    </Text>
  );
}

const toneColor = {
  income: colors.income,
  expense: colors.expense,
  neutral: colors.text
} as const;

const styles = StyleSheet.create({
  base: {
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    fontWeight: "700"
  }
});
