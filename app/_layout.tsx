import "react-native-gesture-handler";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { colors } from "@/src/constants/colors";

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    primary: colors.primary,
    text: colors.text,
    border: colors.border
  }
};

export default function RootLayout() {
  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="categories/index" options={{ title: "Danh mục" }} />
        <Stack.Screen name="categories/create" options={{ title: "Thêm danh mục" }} />
        <Stack.Screen name="categories/[id]" options={{ title: "Sửa danh mục" }} />
        <Stack.Screen name="debt-persons/index" options={{ title: "Người công nợ" }} />
        <Stack.Screen name="debt-persons/create" options={{ title: "Thêm người" }} />
        <Stack.Screen name="debt-persons/[id]" options={{ title: "Sửa người" }} />
        <Stack.Screen name="transactions/create" options={{ title: "Thêm giao dịch" }} />
        <Stack.Screen name="transactions/[id]" options={{ title: "Chi tiết giao dịch" }} />
        <Stack.Screen name="transactions/[id]/edit" options={{ title: "Sửa giao dịch" }} />
        <Stack.Screen name="debts/create" options={{ title: "Thêm công nợ" }} />
        <Stack.Screen name="debts/[id]" options={{ title: "Sửa công nợ" }} />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}
