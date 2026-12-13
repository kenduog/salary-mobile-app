import { useCallback, useState } from "react";

/** Trạng thái riêng cho pull-to-refresh để không hiện spinner toàn màn khi tải lại. */
export function useRefreshing(refresh: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  return { refreshing, onRefresh };
}
