import { ActivityIndicator, Platform, Pressable, StyleSheet, Text } from "react-native";

import { colors, hitSlop } from "../theme";

interface HeaderTextButtonProps {
  title: string;
  onPress: () => void;
  bold?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

/** Nút chữ trên thanh điều hướng (Hủy / Lưu) theo chuẩn iOS. */
export function HeaderTextButton({ title, onPress, bold, disabled, loading }: HeaderTextButtonProps) {
  if (loading) {
    return <ActivityIndicator color={colors.primary} style={styles.spinner} />;
  }
  return (
    <Pressable accessibilityRole="button" disabled={disabled} hitSlop={hitSlop} onPress={onPress} style={styles.button}>
      <Text style={[styles.text, bold && styles.bold, disabled && styles.disabled]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // Web/Android: header không tự chừa lề như iOS → thêm lề để nút không dính mép.
    marginHorizontal: Platform.OS === "ios" ? 0 : 12,
    paddingHorizontal: 4,
    paddingVertical: 4
  },
  text: {
    color: colors.primary,
    fontSize: 17
  },
  bold: {
    fontWeight: "700"
  },
  disabled: {
    opacity: 0.4
  },
  spinner: {
    marginHorizontal: Platform.OS === "ios" ? 0 : 12,
    paddingHorizontal: 8
  }
});
