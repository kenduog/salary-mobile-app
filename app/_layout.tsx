import "react-native-gesture-handler";
import "react-native-reanimated";

import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ActionSheetHost } from "@/src/components/ui/ActionSheetHost";
import { ToastHost } from "@/src/components/ui/Toast";
import { colors } from "@/src/theme";

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.background,
    primary: colors.primary,
    text: colors.text,
    border: colors.border
  }
};

/** Form tạo mới mở dạng modal trượt từ dưới (chuẩn iOS), vuốt xuống để đóng. */
const modalOptions = Platform.select({
  ios: { presentation: "modal" as const },
  default: { presentation: "card" as const, animation: "slide_from_bottom" as const }
});

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider value={navigationTheme}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerTintColor: colors.primary,
            headerTitleStyle: { color: colors.text, fontWeight: "700" },
            headerBackButtonDisplayMode: "minimal",
            contentStyle: { backgroundColor: colors.background }
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Trang chủ" }} />
          <Stack.Screen name="transactions/create" options={{ title: "Thêm giao dịch", ...modalOptions }} />
          <Stack.Screen name="transactions/[id]" options={{ title: "Chi tiết giao dịch" }} />
          <Stack.Screen name="transactions/[id]/edit" options={{ title: "Sửa giao dịch" }} />
          <Stack.Screen name="debts/create" options={{ title: "Thêm công nợ", ...modalOptions }} />
          <Stack.Screen name="debts/[id]" options={{ title: "Sửa công nợ" }} />
          <Stack.Screen name="categories/index" options={{ title: "Danh mục" }} />
          <Stack.Screen name="categories/create" options={{ title: "Thêm danh mục", ...modalOptions }} />
          <Stack.Screen name="categories/[id]" options={{ title: "Sửa danh mục" }} />
          <Stack.Screen name="debt-persons/index" options={{ title: "Người công nợ" }} />
          <Stack.Screen name="debt-persons/create" options={{ title: "Thêm người", ...modalOptions }} />
          <Stack.Screen name="debt-persons/[id]" options={{ title: "Sửa người" }} />
          <Stack.Screen name="funds/create" options={{ title: "Tạo quỹ", ...modalOptions }} />
          <Stack.Screen name="funds/allocate" options={{ title: "Chia tiền", ...modalOptions }} />
          <Stack.Screen name="funds/[id]" options={{ title: "Quỹ" }} />
          <Stack.Screen name="funds/[id]/edit" options={{ title: "Sửa quỹ" }} />
        </Stack>
        <ActionSheetHost />
        <ToastHost />
        <StatusBar style="dark" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
