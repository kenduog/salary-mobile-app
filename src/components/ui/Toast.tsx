import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, spacing } from "../../theme";
import { useToastStore } from "../../utils/toast";

/** Hiển thị thông báo ngắn phía trên màn hình, tự ẩn sau ~2 giây. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const current = useToastStore((state) => state.current);
  const hide = useToastStore((state) => state.hide);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!current) {
      return;
    }
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
    const timer = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => hide());
    }, 2200);
    return () => clearTimeout(timer);
  }, [anim, current, hide]);

  if (!current) {
    return null;
  }

  const success = current.tone === "success";

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {
          top: insets.top + spacing.sm,
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }]
        }
      ]}
    >
      <Ionicons name={success ? "checkmark-circle" : "alert-circle"} size={20} color={success ? "#4ADE80" : "#F87171"} />
      <Text style={styles.text} numberOfLines={2}>
        {current.message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "rgba(15, 23, 42, 0.94)",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: spacing.sm,
    maxWidth: "90%",
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    position: "absolute",
    zIndex: 1000
  },
  text: {
    color: colors.white,
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600"
  }
});
