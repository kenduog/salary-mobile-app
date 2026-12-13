import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { colors, radius } from "../../theme";

type Variant = "primary" | "secondary" | "tinted" | "danger" | "dangerTinted" | "ghost";
type IconName = ComponentProps<typeof Ionicons>["name"];

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: "md" | "sm";
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

const palette: Record<Variant, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, fg: colors.white, border: colors.primary },
  secondary: { bg: colors.surface, fg: colors.text, border: colors.borderStrong },
  tinted: { bg: colors.primarySoft, fg: colors.primaryPressed, border: colors.primarySoft },
  danger: { bg: colors.danger, fg: colors.white, border: colors.danger },
  dangerTinted: { bg: colors.dangerSoft, fg: colors.danger, border: colors.dangerSoft },
  ghost: { bg: "transparent", fg: colors.primary, border: "transparent" }
};

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  disabled,
  loading,
  style
}: ButtonProps) {
  const tone = palette[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === "sm" && styles.small,
        { backgroundColor: tone.bg, borderColor: tone.border },
        pressed && styles.pressed,
        inactive && styles.disabled,
        style
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={tone.fg} />
        ) : icon ? (
          <Ionicons name={icon} size={size === "sm" ? 16 : 18} color={tone.fg} />
        ) : null}
        <Text style={[styles.text, size === "sm" && styles.smallText, { color: tone.fg }]} numberOfLines={1}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: 18
  },
  small: {
    borderRadius: radius.sm,
    minHeight: 36,
    paddingHorizontal: 12
  },
  content: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "center"
  },
  text: {
    fontSize: 16,
    fontWeight: "700"
  },
  smallText: {
    fontSize: 14
  },
  pressed: {
    opacity: 0.82
  },
  disabled: {
    opacity: 0.5
  }
});
