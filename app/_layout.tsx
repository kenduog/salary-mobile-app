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
        <Stack.Screen name="categories/index" options={{ title: "Loai thu chi" }} />
        <Stack.Screen name="categories/create" options={{ title: "Them loai thu chi" }} />
        <Stack.Screen name="categories/[id]" options={{ title: "Sua loai thu chi" }} />
        <Stack.Screen name="debt-persons/index" options={{ title: "Nguoi cong no" }} />
        <Stack.Screen name="debt-persons/create" options={{ title: "Them nguoi" }} />
        <Stack.Screen name="debt-persons/[id]" options={{ title: "Sua nguoi" }} />
        <Stack.Screen name="transactions/create" options={{ title: "Them giao dich" }} />
        <Stack.Screen name="transactions/[id]" options={{ title: "Sua giao dich" }} />
        <Stack.Screen name="debts/create" options={{ title: "Them cong no" }} />
        <Stack.Screen name="debts/[id]" options={{ title: "Sua cong no" }} />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}
