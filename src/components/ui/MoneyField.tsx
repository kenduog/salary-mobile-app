import { useId } from "react";
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

import { colors, radius, spacing } from "../../theme";
import { hapticSelection } from "../../utils/haptics";
import { formatCompactMoney, formatMoney, parseMoney } from "../../utils/money";
import { fieldStyles } from "./TextField";

interface MoneyFieldProps {
  label?: string;
  value: string;
  onChange: (raw: string) => void;
  onBlur?: () => void;
  error?: string;
  placeholder?: string;
  /** Kiểu chữ lớn cho số tiền chính của form. */
  large?: boolean;
  color?: string;
  /** Các mức tiền gợi ý chạm nhanh. */
  quickAmounts?: number[];
  /** Số tiền hay nhập – chạm để điền đúng số đó. */
  suggestions?: number[];
  autoFocus?: boolean;
  compact?: boolean;
}

/**
 * Ô nhập tiền: tự định dạng 1.000.000, bàn phím số.
 * Trên iOS bàn phím number-pad không có phím Return nên phải thêm thanh "Xong" (InputAccessoryView).
 */
export function MoneyField({
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder = "0",
  large,
  color = colors.text,
  quickAmounts,
  suggestions,
  autoFocus,
  compact
}: MoneyFieldProps) {
  const accessoryId = `money-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const raw = String(value ?? "").replace(/\D/g, "");
  const display = raw ? formatMoney(Number(raw)) : "";

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={fieldStyles.label}>{label}</Text> : null}
      <View style={[styles.box, large && styles.boxLarge, compact && styles.boxCompact, error ? styles.boxError : null]}>
        <TextInput
          autoFocus={autoFocus}
          value={display}
          onChangeText={(text) => onChange(text.replace(/\D/g, "").replace(/^0+(?=\d)/, ""))}
          onBlur={onBlur}
          keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
          inputAccessoryViewID={Platform.OS === "ios" ? accessoryId : undefined}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          maxLength={19}
          selectionColor={colors.primary}
          style={[styles.input, large && styles.inputLarge, { color }]}
        />
        <Text style={[styles.currency, large && styles.currencyLarge]}>đ</Text>
      </View>
      {suggestions?.length ? (
        <View style={styles.quickRow}>
          <Text style={styles.suggestLabel}>Hay nhập:</Text>
          {suggestions.map((amount) => {
            const active = parseMoney(raw) === amount;
            return (
              <Pressable
                key={`s-${amount}`}
                accessibilityRole="button"
                accessibilityLabel={`Điền ${formatMoney(amount)} đồng`}
                onPress={() => {
                  hapticSelection();
                  onChange(String(amount));
                }}
                style={({ pressed }) => [styles.quick, styles.suggest, active && styles.suggestActive, pressed && styles.quickPressed]}
              >
                <Text style={[styles.quickText, styles.suggestText]}>{formatMoney(amount)}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {quickAmounts?.length ? (
        <View style={styles.quickRow}>
          {quickAmounts.map((amount) => (
            <Pressable
              key={amount}
              accessibilityRole="button"
              onPress={() => {
                hapticSelection();
                onChange(String(parseMoney(raw) + amount));
              }}
              style={({ pressed }) => [styles.quick, pressed && styles.quickPressed]}
            >
              <Text style={styles.quickText}>+{formatCompactMoney(amount)}</Text>
            </Pressable>
          ))}
          {raw ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Xóa số tiền"
              onPress={() => onChange("")}
              style={({ pressed }) => [styles.quick, styles.clear, pressed && styles.quickPressed]}
            >
              <Text style={[styles.quickText, styles.clearText]}>Xóa</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {error ? <Text style={fieldStyles.error}>{error}</Text> : null}

      {Platform.OS === "ios" ? (
        <InputAccessoryView nativeID={accessoryId}>
          <View style={styles.accessory}>
            <Text style={styles.accessoryValue} numberOfLines={1}>
              {display ? `${display} đ` : ""}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => Keyboard.dismiss()} hitSlop={10}>
              <Text style={styles.accessoryDone}>Xong</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm
  },
  box: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 50,
    paddingHorizontal: 14
  },
  boxLarge: {
    minHeight: 72
  },
  boxCompact: {
    minHeight: 44
  },
  boxError: {
    borderColor: colors.danger
  },
  input: {
    flex: 1,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
    paddingVertical: 10
  },
  inputLarge: {
    fontSize: 32,
    fontWeight: "800"
  },
  currency: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 6
  },
  currencyLarge: {
    fontSize: 24
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  quick: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  quickPressed: {
    opacity: 0.6
  },
  quickText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "700"
  },
  suggestLabel: {
    alignSelf: "center",
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700"
  },
  suggest: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FCD34D",
    borderWidth: 1
  },
  suggestActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary
  },
  suggestText: {
    color: colors.text
  },
  clear: {
    backgroundColor: colors.dangerSoft
  },
  clearText: {
    color: colors.danger
  },
  accessory: {
    alignItems: "center",
    backgroundColor: "#F1F3F6",
    borderTopColor: colors.borderStrong,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: 10
  },
  accessoryValue: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 15,
    fontWeight: "700"
  },
  accessoryDone: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: "700"
  }
});
