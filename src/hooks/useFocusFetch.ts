import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

/**
 * Gọi `load` mỗi khi màn hình được focus và khi `deps` thay đổi trong lúc đang focus.
 * Trả về chính hàm load (ổn định theo deps) để dùng cho pull-to-refresh.
 */
export function useFocusFetch(load: () => Promise<unknown>, deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableLoad = useCallback(load, deps);

  useFocusEffect(
    useCallback(() => {
      void stableLoad();
    }, [stableLoad])
  );

  return stableLoad;
}
