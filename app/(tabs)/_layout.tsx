import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { ComponentProps } from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/src/theme";
import { hapticSelection } from "@/src/utils/haptics";

type IconName = ComponentProps<typeof Ionicons>["name"];

function tabIcon(outline: IconName, filled: IconName) {
  function TabIcon({ color, size, focused }: { color: string; size: number; focused: boolean }) {
    return <Ionicons name={focused ? filled : outline} size={size} color={color} />;
  }
  return TabIcon;
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenListeners={{ tabPress: () => hapticSelection() }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: "600", lineHeight: 15, letterSpacing: -0.1 },
        tabBarItemStyle: Platform.OS !== "ios" ? { height: 58 } : undefined,
        // Tab bar tự xử lý safe area (home indicator iPhone) – không cộng thêm thủ công.
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          // Web/Android: chiều cao mặc định quá thấp nên chữ bị cắt → đặt cao hơn, cộng phần mép dưới (thanh home iPhone).
          ...(Platform.OS !== "ios"
            ? { height: 68 + insets.bottom, paddingTop: 4, paddingBottom: 6 + insets.bottom }
            : null)
        },
        sceneStyle: { backgroundColor: colors.background }
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Tổng quan", tabBarIcon: tabIcon("home-outline", "home") }} />
      <Tabs.Screen name="transactions" options={{ title: "Thu chi", tabBarIcon: tabIcon("wallet-outline", "wallet") }} />
      <Tabs.Screen name="savings" options={{ title: "Tiết kiệm", tabBarIcon: tabIcon("cube-outline", "cube") }} />
      <Tabs.Screen name="debts" options={{ title: "Công nợ", tabBarIcon: tabIcon("people-outline", "people") }} />
      <Tabs.Screen name="statistics" options={{ title: "Thống kê", tabBarIcon: tabIcon("bar-chart-outline", "bar-chart") }} />
      <Tabs.Screen name="settings" options={{ title: "Cài đặt", tabBarIcon: tabIcon("settings-outline", "settings") }} />
    </Tabs>
  );
}
