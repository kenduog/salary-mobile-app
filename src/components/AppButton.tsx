import { ComponentProps, PropsWithChildren } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";

import { colors } from "../constants/colors";

type Variant = "primary" | "secondary" | "danger" | "ghost";
type IconName = ComponentProps<typeof Ionicons>["name"];

interface AppButtonProps extends PropsWithChildren {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: IconName;
  style?: ViewStyle;
}

export function AppButton({
  title,
  onPress,
  variant = "primary",
  disabled,
  icon,
  style
}: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style
      ]}
    >
      <View style={styles.content}>
        {icon ? <Ionicons name={icon} size={17} color={textStyles[variant].color} /> : null}
        <Text style={[styles.text, textStyles[variant]]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 16
  },
  content: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "center"
  },
  text: {
    fontSize: 15,
    fontWeight: "700"
  },
  disabled: {
    opacity: 0.6
  },
  pressed: {
    transform: [{ scale: 0.99 }]
  }
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    minHeight: 36,
    paddingHorizontal: 0
  }
});

const textStyles = StyleSheet.create({
  primary: {
    color: colors.surface
  },
  secondary: {
    color: colors.text
  },
  danger: {
    color: colors.surface
  },
  ghost: {
    color: colors.primary
  }
});
