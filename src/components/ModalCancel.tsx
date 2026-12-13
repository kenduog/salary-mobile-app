import { router, Stack } from "expo-router";
import { Platform } from "react-native";

import { HeaderTextButton } from "./HeaderTextButton";

/**
 * Màn tạo mới (modal) cần nút "Hủy" bên trái:
 * - iOS: modal không có nút Back.
 * - Web: mở thẳng bằng link/tải lại trang thì không có lịch sử → nút Back biến mất, để lại khoảng trống.
 */
export function ModalCancel() {
  if (Platform.OS === "android") {
    return null;
  }
  return (
    <Stack.Screen
      options={{
        headerLeft: () => (
          <HeaderTextButton title="Hủy" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
        )
      }}
    />
  );
}
