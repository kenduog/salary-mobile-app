import { PropsWithChildren } from "react";
import { Platform, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, spacing } from "../../theme";

/**
 * Khung cho màn hình form.
 * iOS: chỉ dùng `automaticallyAdjustKeyboardInsets` (bản cũ kết hợp thêm KeyboardAvoidingView
 * nên nội dung bị đẩy lên gấp đôi, để lại khoảng trống lớn phía trên bàn phím).
 * Android: dùng softwareKeyboardLayoutMode = "resize" trong app.json.
 */
export function FormScreen({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    backgroundColor: colors.background,
    flex: 1
  },
  content: {
    gap: spacing.xl,
    padding: spacing.lg
  }
});
